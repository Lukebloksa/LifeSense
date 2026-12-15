import { FormEvent, ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import ui from "../../styles/ui.module.css";
import styles from "./SettingsPage.module.css";
import Navigation from "../../components/navigation/Navigation";
import Modal from "../../components/ui/modal/Modal";
import {
    BellIcon,
    CheckIcon,
    EyeIcon,
    EyeOffIcon,
    LockIcon,
    MonitorIcon,
    MoonIcon,
    SunIcon,
    TrashIcon,
    UserIcon,
    WarningIcon,
} from "../../components/ui/icons/Icons";
import { Account, changePassword, deleteAccount, getAccount, updateAccount } from "../../api/account";
import { ThemePreference, useTheme } from "../../hooks/useTheme";
import { clearToken } from "../../utils/auth";

const IN_APP_ALERTS_KEY = "lifesense-inapp-alerts";
const MIN_PASSWORD_LENGTH = 8;

const SECTIONS = [
    { id: "profile", label: "Profile", mobileLabel: "Profile", icon: <UserIcon size={14} /> },
    { id: "password", label: "Password", mobileLabel: "Password", icon: <LockIcon size={14} /> },
    { id: "notifications", label: "Notifications", mobileLabel: "Alerts", icon: <BellIcon size={14} /> },
    { id: "appearance", label: "Appearance", mobileLabel: "Appearance", icon: <SunIcon size={14} /> },
    { id: "danger", label: "Danger zone", mobileLabel: "Delete", icon: <WarningIcon size={14} /> },
];

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: ReactNode }[] = [
    { value: "light", label: "Light", icon: <SunIcon size={16} /> },
    { value: "dark", label: "Dark", icon: <MoonIcon size={16} /> },
    { value: "system", label: "System", icon: <MonitorIcon size={16} /> },
];

// gets initials from username (e.g. Lukas Bloksa -> LB)
function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface PasswordInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    autoComplete: string;
}

// password field with button to show the text
function PasswordInput({ label, value, onChange, placeholder, autoComplete }: PasswordInputProps) {
    const [isVisible, setIsVisible] = useState(false);
    return (
        <label className={ui.field}>
            <span className={ui.label}>{label}</span>
            <span className={ui.inputWrap}>
                <input
                    className={ui.input}
                    type={isVisible ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                />
                <button
                    type="button"
                    className={ui.inputIconButton}
                    onClick={() => setIsVisible((prev) => !prev)}
                    aria-label={isVisible ? "Hide password" : "Show password"}
                >
                    {isVisible ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
                </button>
            </span>
        </label>
    );
}

export default function SettingsPage() {
    const navigate = useNavigate();
    const { theme, preference, setPreference } = useTheme();

    const [account, setAccount] = useState<Account | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [activeSection, setActiveSection] = useState("profile");

    const [username, setUsername] = useState("");
    const [profileMessage, setProfileMessage] = useState<{ ok: boolean; text: string } | null>(null);
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordMessage, setPasswordMessage] = useState<{ ok: boolean; text: string } | null>(null);
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    const [inAppAlerts, setInAppAlerts] = useState(() => localStorage.getItem(IN_APP_ALERTS_KEY) !== "false");

    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState("");
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // loads account of logged in user
    useEffect(() => {
        let cancelled = false;
        getAccount()
            .then((data) => {
                if (cancelled) return;
                setAccount(data);
                setUsername(data.username);
            })
            .catch((e) => {
                if (!cancelled) setLoadError(e instanceof Error ? e.message : "Loading account failed.");
            });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        localStorage.setItem(IN_APP_ALERTS_KEY, String(inAppAlerts));
    }, [inAppAlerts]);

    const scrollToSection = (id: string) => {
        setActiveSection(id);
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const saveProfile = async (e: FormEvent) => {
        e.preventDefault();
        if (!username.trim()) {
            setProfileMessage({ ok: false, text: "Username cannot be empty." });
            return;
        }
        setIsSavingProfile(true);
        setProfileMessage(null);
        try {
            const updated = await updateAccount(username.trim());
            setAccount(updated);
            setUsername(updated.username);
            setProfileMessage({ ok: true, text: "Changes saved." });
        } catch (err) {
            setProfileMessage({ ok: false, text: err instanceof Error ? err.message : "Saving failed." });
        } finally {
            setIsSavingProfile(false);
        }
    };

    const savePassword = async (e: FormEvent) => {
        e.preventDefault();
        if (!currentPassword || !newPassword) {
            setPasswordMessage({ ok: false, text: "Please fill in all password fields." });
            return;
        }
        if (newPassword.length < MIN_PASSWORD_LENGTH) {
            setPasswordMessage({ ok: false, text: `New password must have at least ${MIN_PASSWORD_LENGTH} characters.` });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordMessage({ ok: false, text: "New passwords do not match." });
            return;
        }
        setIsSavingPassword(true);
        setPasswordMessage(null);
        try {
            await changePassword(currentPassword, newPassword);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordMessage({ ok: true, text: "Password updated." });
        } catch (err) {
            setPasswordMessage({ ok: false, text: err instanceof Error ? err.message : "Updating password failed." });
        } finally {
            setIsSavingPassword(false);
        }
    };

    const confirmDelete = async (e: FormEvent) => {
        e.preventDefault();
        if (!account || deleteConfirm.trim() !== account.email) return;
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await deleteAccount();
            clearToken();
            navigate("/login", { replace: true });
        } catch (err) {
            setDeleteError(err instanceof Error ? err.message : "Deleting account failed.");
            setIsDeleting(false);
        }
    };

    const closeDelete = () => {
        setIsDeleteOpen(false);
        setDeleteConfirm("");
        setDeleteError(null);
    };

    const themeLabel = preference === "system" ? `System (${theme === "dark" ? "dark" : "light"})` : preference === "dark" ? "Dark" : "Light";

    return (
        <div className={ui.page}>
            <Navigation />

            <main className={ui.content}>
                <header className={ui.pageHeader}>
                    <div>
                        <h1 className={ui.title}>Settings</h1>
                        <p className={ui.subtitle}>Manage your account, security and app preferences</p>
                    </div>
                </header>

                <nav className={styles.mobileTabs} aria-label="Settings sections">
                    {SECTIONS.map((section) => (
                        <button
                            key={section.id}
                            type="button"
                            className={`${styles.mobileTab} ${activeSection === section.id ? styles.mobileTabActive : ""}`}
                            onClick={() => scrollToSection(section.id)}
                        >
                            {section.mobileLabel}
                        </button>
                    ))}
                </nav>

                <div className={styles.layout}>
                    <nav className={`${ui.card} ${styles.sideNav}`} aria-label="Settings sections">
                        <p className={styles.sideNavTitle}>Sections</p>
                        {SECTIONS.map((section) => (
                            <button
                                key={section.id}
                                type="button"
                                className={[
                                    styles.sideNavItem,
                                    activeSection === section.id ? styles.sideNavItemActive : "",
                                    section.id === "danger" ? styles.sideNavItemDanger : "",
                                ].join(" ")}
                                onClick={() => scrollToSection(section.id)}
                            >
                                {section.icon}
                                {section.label}
                            </button>
                        ))}
                    </nav>

                    <div className={styles.sections}>
                        {loadError && <p className={ui.errorText} role="alert">{loadError}</p>}

                        <section id="profile" className={`${ui.card} ${ui.cardPadded} ${styles.section}`}>
                            <h2 className={ui.cardTitle}>Profile</h2>
                            <p className={ui.cardSubtitle}>Your name and email used to sign in.</p>

                            <div className={styles.profileRow}>
                                <span className={styles.avatar}>{getInitials(account?.username ?? "")}</span>
                                <div>
                                    <p className={styles.profileName}>{account?.username ?? "Loading..."}</p>
                                    <p className={ui.hint}>{account?.email}</p>
                                </div>
                            </div>

                            <form onSubmit={saveProfile} className={styles.form}>
                                <div className={styles.twoColumns}>
                                    <label className={ui.field}>
                                        <span className={ui.label}>Username</span>
                                        <input
                                            className={ui.input}
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            maxLength={100}
                                            autoComplete="username"
                                        />
                                    </label>
                                    <label className={ui.field}>
                                        <span className={ui.label}>Email</span>
                                        <input className={ui.input} value={account?.email ?? ""} readOnly />
                                        <span className={ui.hint}>Email is used to sign in and can’t be changed yet.</span>
                                    </label>
                                </div>
                                <div className={styles.formFooter}>
                                    {profileMessage && (
                                        <p className={profileMessage.ok ? ui.successText : ui.errorText} role="status">{profileMessage.text}</p>
                                    )}
                                    <button
                                        type="submit"
                                        className={`${ui.button} ${ui.buttonPrimary}`}
                                        disabled={!account || isSavingProfile || username.trim() === account.username}
                                    >
                                        {isSavingProfile ? "Saving..." : "Save changes"}
                                    </button>
                                </div>
                            </form>
                        </section>

                        <section id="password" className={`${ui.card} ${ui.cardPadded} ${styles.section}`}>
                            <h2 className={ui.cardTitle}>Password</h2>
                            <p className={ui.cardSubtitle}>Use at least {MIN_PASSWORD_LENGTH} characters. You stay signed in after the change.</p>

                            <form onSubmit={savePassword} className={styles.form}>
                                <PasswordInput
                                    label="Current password"
                                    value={currentPassword}
                                    onChange={setCurrentPassword}
                                    placeholder="Current password"
                                    autoComplete="current-password"
                                />
                                <div className={styles.twoColumns}>
                                    <PasswordInput
                                        label="New password"
                                        value={newPassword}
                                        onChange={setNewPassword}
                                        placeholder="New password"
                                        autoComplete="new-password"
                                    />
                                    <PasswordInput
                                        label="Confirm new password"
                                        value={confirmPassword}
                                        onChange={setConfirmPassword}
                                        placeholder="Repeat new password"
                                        autoComplete="new-password"
                                    />
                                </div>
                                <div className={styles.formFooter}>
                                    {passwordMessage && (
                                        <p className={passwordMessage.ok ? ui.successText : ui.errorText} role="status">{passwordMessage.text}</p>
                                    )}
                                    <button type="submit" className={`${ui.button} ${ui.buttonPrimary}`} disabled={isSavingPassword}>
                                        {isSavingPassword ? "Updating..." : "Update password"}
                                    </button>
                                </div>
                            </form>
                        </section>

                        <section id="notifications" className={`${ui.card} ${ui.cardPadded} ${styles.section}`}>
                            <h2 className={ui.cardTitle}>Notifications</h2>
                            <p className={ui.cardSubtitle}>Get warned when a sensor leaves its ideal range.</p>

                            <div className={styles.toggleList}>
                                <div className={styles.toggleRow}>
                                    <div>
                                        <p className={styles.toggleTitle}>In-app alerts</p>
                                        <p className={ui.hint}>Show a warning on the dashboard when a value is out of its min / max range.</p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={inAppAlerts}
                                        aria-label="In-app alerts"
                                        className={`${styles.switch} ${inAppAlerts ? styles.switchOn : ""}`}
                                        onClick={() => setInAppAlerts((prev) => !prev)}
                                    >
                                        <span className={styles.switchKnob} />
                                    </button>
                                </div>
                                <div className={`${styles.toggleRow} ${styles.toggleRowDisabled}`}>
                                    <div>
                                        <p className={styles.toggleTitle}>
                                            Email alerts <span className={`${ui.pill} ${styles.soonPill}`}>Coming soon</span>
                                        </p>
                                        <p className={ui.hint}>Send an email when a value stays out of range for 15 minutes.</p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={false}
                                        aria-label="Email alerts (coming soon)"
                                        className={styles.switch}
                                        disabled
                                    >
                                        <span className={styles.switchKnob} />
                                    </button>
                                </div>
                            </div>
                        </section>

                        <section id="appearance" className={`${ui.card} ${ui.cardPadded} ${styles.section}`}>
                            <h2 className={ui.cardTitle}>Appearance</h2>
                            <p className={ui.cardSubtitle}>Choose how LifeSense looks on this device.</p>

                            <div className={styles.themeOptions} role="radiogroup" aria-label="Theme">
                                {THEME_OPTIONS.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={preference === option.value}
                                        className={`${styles.themeOption} ${preference === option.value ? styles.themeOptionActive : ""}`}
                                        onClick={() => setPreference(option.value)}
                                    >
                                        <span className={`${styles.themePreview} ${styles[`themePreview_${option.value}`]}`}>
                                            {option.icon}
                                        </span>
                                        <span className={styles.themeLabel}>
                                            {option.label}
                                            {preference === option.value && <CheckIcon size={14} />}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </section>

                        <section id="danger" className={`${ui.card} ${ui.cardPadded} ${styles.dangerCard}`}>
                            <div>
                                <h2 className={`${ui.cardTitle} ${styles.dangerTitle}`}>Delete account</h2>
                                <p className={ui.cardSubtitle}>
                                    Permanently deletes your account, all sensors and all measurements. This can’t be undone.
                                </p>
                            </div>
                            <button
                                type="button"
                                className={`${ui.button} ${ui.buttonDangerOutline}`}
                                onClick={() => setIsDeleteOpen(true)}
                                disabled={!account}
                            >
                                Delete account
                            </button>
                        </section>
                    </div>

                    <aside className={`${ui.card} ${styles.summary}`} aria-label="Account summary">
                        <h2 className={styles.summaryTitle}>Account</h2>
                        <dl className={styles.summaryList}>
                            <div><dt>Sensors</dt><dd>{account ? account.sensorCount : "–"}</dd></div>
                            <div><dt>Measurements</dt><dd>{account ? account.measurementCount.toLocaleString("cs-CZ") : "–"}</dd></div>
                            <div>
                                <dt>API key</dt>
                                <dd className={account?.apiKey ? styles.summaryActive : ""}>{account ? (account.apiKey ? "Active" : "Missing") : "–"}</dd>
                            </div>
                            <div><dt>Theme</dt><dd>{themeLabel}</dd></div>
                        </dl>
                        <Link to="/sensors" className={`${ui.pill} ${ui.pillGreen} ${styles.summaryLink}`}>
                            Manage sensors &amp; API key →
                        </Link>
                    </aside>
                </div>
            </main>

            {isDeleteOpen && account && (
                <Modal onClose={closeDelete} labelledBy="delete-account-title" size="small">
                    <form onSubmit={confirmDelete} className={styles.modalForm}>
                        <span className={styles.dangerIcon}><TrashIcon size={22} /></span>
                        <div>
                            <h2 id="delete-account-title" className={styles.modalTitle}>Delete your account?</h2>
                            <p className={styles.modalText}>
                                Your account, all {account.sensorCount} sensors and {account.measurementCount.toLocaleString("cs-CZ")} measurements
                                will be permanently deleted. This can’t be undone.
                            </p>
                        </div>
                        <label className={ui.field}>
                            <span className={ui.label}>Type your email to confirm</span>
                            <input
                                className={ui.input}
                                value={deleteConfirm}
                                onChange={(e) => setDeleteConfirm(e.target.value)}
                                placeholder={account.email}
                                autoFocus
                            />
                        </label>
                        {deleteError && <p className={ui.errorText} role="alert">{deleteError}</p>}
                        <div className={styles.modalActions}>
                            <button type="button" className={`${ui.button} ${ui.buttonSecondary}`} onClick={closeDelete}>
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className={`${ui.button} ${ui.buttonDanger}`}
                                disabled={deleteConfirm.trim() !== account.email || isDeleting}
                            >
                                <TrashIcon size={14} />
                                {isDeleting ? "Deleting..." : "Delete account"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}
