import { useState } from "react";

import ui from "../../styles/ui.module.css";
import styles from "./SensorsPage.module.css";
import Modal from "../../components/ui/modal/Modal";
import { CopyIcon, EyeIcon, EyeOffIcon, KeyIcon, RefreshIcon } from "../../components/ui/icons/Icons";
import { regenerateApiKey } from "../../api/account";

interface ApiKeyCardProps {
    apiKey: string | null;
    onChanged: (apiKey: string) => void;
}

// hides middle of the key, shows only start and end
function maskKey(key: string): string {
    if (key.length <= 8) return key;
    return `${key.slice(0, 4)}${"•".repeat(16)}${key.slice(-4)}`;
}

const STEPS = [
    "Add a sensor and copy its ID from the list.",
    "Put the API key and sensor ID into the device config.",
    "The device sends readings to POST /api/measurements with header X-API-KEY.",
];

// one api key for whole account, devices send it with every measurement
function ApiKeyCard({ apiKey, onChanged }: ApiKeyCardProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const copyKey = async () => {
        if (!apiKey) return;
        try {
            await navigator.clipboard.writeText(apiKey);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            setError("Copying failed, select the key and copy it manually.");
            setIsVisible(true);
        }
    };

    const regenerate = async () => {
        setIsRegenerating(true);
        setError(null);
        try {
            const account = await regenerateApiKey();
            onChanged(account.apiKey);
            setIsConfirmOpen(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Regenerating key failed.");
        } finally {
            setIsRegenerating(false);
        }
    };

    return (
        <section className={`${ui.card} ${ui.cardPadded} ${styles.apiCard}`} aria-labelledby="api-key-title">
            <div className={styles.apiHeader}>
                <span className={styles.apiIcon}><KeyIcon size={18} /></span>
                <div>
                    <h2 id="api-key-title" className={styles.apiTitle}>Device API key</h2>
                    <p className={ui.cardSubtitle}>One key for all your sensors</p>
                </div>
            </div>

            <p className={styles.apiText}>
                Your Raspberry Pi sends measurements with this key. Keep it secret – anyone who has it can send
                data to your account.
            </p>

            <div className={styles.keyBox}>
                <code className={styles.keyValue}>
                    {apiKey ? (isVisible ? apiKey : maskKey(apiKey)) : "Loading..."}
                </code>
                <button
                    type="button"
                    className={ui.iconButton}
                    onClick={() => setIsVisible((prev) => !prev)}
                    aria-label={isVisible ? "Hide API key" : "Show API key"}
                    disabled={!apiKey}
                >
                    {isVisible ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
                </button>
                <button type="button" className={ui.iconButton} onClick={copyKey} aria-label="Copy API key" disabled={!apiKey}>
                    <CopyIcon size={15} />
                </button>
            </div>

            <div className={styles.apiButtons}>
                <button type="button" className={`${ui.button} ${ui.buttonPrimary}`} onClick={copyKey} disabled={!apiKey}>
                    <CopyIcon size={14} />
                    {copied ? "Copied!" : "Copy key"}
                </button>
                <button type="button" className={`${ui.button} ${ui.buttonSecondary}`} onClick={() => setIsConfirmOpen(true)} disabled={!apiKey}>
                    <RefreshIcon size={14} />
                    Regenerate
                </button>
            </div>

            {error && <p className={ui.errorText} role="alert">{error}</p>}

            <div className={styles.steps}>
                <h3 className={styles.stepsTitle}>How to connect a device</h3>
                <ol className={styles.stepsList}>
                    {STEPS.map((step, idx) => (
                        <li key={step}>
                            <span className={styles.stepNumber}>{idx + 1}</span>
                            <span>{step}</span>
                        </li>
                    ))}
                </ol>
            </div>

            <p className={styles.warningBox}>Regenerating the key disconnects all devices until you update them.</p>

            {isConfirmOpen && (
                <Modal onClose={() => setIsConfirmOpen(false)} labelledBy="regenerate-title" size="small">
                    <div className={styles.modalForm}>
                        <div>
                            <h2 id="regenerate-title" className={ui.cardTitle}>Regenerate API key?</h2>
                            <p className={styles.dangerText}>
                                The current key stops working right away. All your devices will stop sending data until
                                you put the new key into them.
                            </p>
                        </div>
                        <div className={styles.modalActions}>
                            <button type="button" className={`${ui.button} ${ui.buttonSecondary}`} onClick={() => setIsConfirmOpen(false)}>
                                Cancel
                            </button>
                            <button type="button" className={`${ui.button} ${ui.buttonPrimary}`} onClick={regenerate} disabled={isRegenerating}>
                                <RefreshIcon size={14} />
                                {isRegenerating ? "Regenerating..." : "Regenerate key"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </section>
    );
}

export default ApiKeyCard;
