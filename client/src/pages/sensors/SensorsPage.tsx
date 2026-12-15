import { KeyboardEvent, ReactNode, useEffect, useState } from "react";

import ui from "../../styles/ui.module.css";
import styles from "./SensorsPage.module.css";
import Navigation from "../../components/navigation/Navigation";
import { CopyIcon, PencilIcon, PlusIcon, SensorTypeIcon, TrashIcon } from "../../components/ui/icons/Icons";
import AddSensorModal from "./AddSensorModal";
import DeleteSensorModal from "./DeleteSensorModal";
import ApiKeyCard from "./ApiKeyCard";
import { getLatestMeasurement, getSensors, Measurement, Sensor } from "../../api/dashboard";
import { getAccount } from "../../api/account";
import { renameSensor } from "../../api/sensors";
import { getSensorTypeLabel } from "../../data/sensorTypes";

interface SensorRow {
    sensor: Sensor;
    latest: Measurement | null;
}

type SensorStatus = "online" | "offline" | "waiting";

// sensor is online when it sent something in last 10 minutes
const ONLINE_LIMIT_MS = 10 * 60 * 1000;

function getStatus(latest: Measurement | null): SensorStatus {
    if (!latest) return "waiting";
    const age = Date.now() - new Date(latest.measuredAt).getTime();
    return age <= ONLINE_LIMIT_MS ? "online" : "offline";
}

// formats time from last measurement (e.g. 2 min ago)
function formatAgo(timestamp: string): string {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(timestamp).getTime()) / 60000));
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return `${days} ${days === 1 ? "day" : "days"} ago`;
}

// shortens uuid to start and end
function shortId(id: string): string {
    return id.length > 14 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id;
}

function StatusPill({ status }: { status: SensorStatus }) {
    if (status === "online") {
        return <span className={`${ui.pill} ${ui.pillGreen}`}><span className={`${ui.dot} ${ui.dotGreen}`} />Online</span>;
    }
    if (status === "waiting") {
        return <span className={`${ui.pill} ${ui.pillYellow}`}>Waiting for data</span>;
    }
    return <span className={ui.pill}><span className={ui.dot} />Offline</span>;
}

export default function SensorsPage() {
    const [rows, setRows] = useState<SensorRow[]>([]);
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [sensorToDelete, setSensorToDelete] = useState<Sensor | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // loads sensors with latest values and api key of account
    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const [sensorList, account] = await Promise.all([getSensors(), getAccount()]);
                const withLatest = await Promise.all(sensorList.map(async (sensor) => ({
                    sensor,
                    latest: await getLatestMeasurement(sensor.id),
                })));
                if (!cancelled) {
                    setRows(withLatest);
                    setApiKey(account.apiKey);
                }
            } catch (e) {
                if (!cancelled) setError(e instanceof Error ? e.message : "Loading sensors failed.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    const onlineCount = rows.filter((row) => getStatus(row.latest) === "online").length;

    const startEditing = (sensor: Sensor) => {
        setEditingId(sensor.id);
        setEditName(sensor.name);
        setActionError(null);
    };

    // saves new name, empty or same name only closes editing
    const saveName = async () => {
        const id = editingId;
        const name = editName.trim();
        setEditingId(null);
        const row = rows.find((r) => r.sensor.id === id);
        if (!id || !row || !name || name === row.sensor.name) return;

        setRows((prev) => prev.map((r) => (r.sensor.id === id ? { ...r, sensor: { ...r.sensor, name } } : r)));
        try {
            await renameSensor(id, name);
        } catch (e) {
            setRows((prev) => prev.map((r) => (r.sensor.id === id ? { ...r, sensor: row.sensor } : r)));
            setActionError(e instanceof Error ? e.message : "Renaming sensor failed.");
        }
    };

    const handleEditKey = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            saveName();
        } else if (e.key === "Escape") {
            setEditingId(null);
        }
    };

    const copyId = async (id: string) => {
        try {
            await navigator.clipboard.writeText(id);
            setCopiedId(id);
            window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1500);
        } catch {
            setActionError("Copying failed, please copy the ID manually.");
        }
    };

    const renderName = (sensor: Sensor) => {
        if (editingId === sensor.id) {
            return (
                <input
                    className={`${ui.input} ${styles.nameInput}`}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={handleEditKey}
                    onBlur={saveName}
                    aria-label="Sensor name"
                    maxLength={100}
                    autoFocus
                />
            );
        }
        return (
            <button type="button" className={styles.nameButton} onClick={() => startEditing(sensor)} title="Click to rename">
                {sensor.name}
            </button>
        );
    };

    const renderId = (sensor: Sensor) => (
        <span className={styles.sensorId}>
            ID {shortId(sensor.id)}
            <button
                type="button"
                className={styles.copyIdButton}
                onClick={() => copyId(sensor.id)}
                aria-label={`Copy ID of ${sensor.name}`}
            >
                <CopyIcon size={11} />
            </button>
            {copiedId === sensor.id && <span className={styles.copied}>Copied</span>}
        </span>
    );

    const renderReading = (row: SensorRow) => (
        <div className={styles.reading}>
            <span className={styles.readingValue}>
                {row.latest ? `${Math.round(row.latest.value * 10) / 10} ${row.sensor.unit}` : "—"}
            </span>
            <span className={styles.readingAgo}>{row.latest ? formatAgo(row.latest.measuredAt) : "No data yet"}</span>
        </div>
    );

    const renderActions = (sensor: Sensor) => (
        <div className={styles.actions}>
            <button type="button" className={ui.iconButton} onClick={() => startEditing(sensor)} aria-label={`Rename ${sensor.name}`}>
                <PencilIcon size={14} />
            </button>
            <button
                type="button"
                className={`${ui.iconButton} ${ui.iconButtonDanger}`}
                onClick={() => setSensorToDelete(sensor)}
                aria-label={`Delete ${sensor.name}`}
            >
                <TrashIcon size={14} />
            </button>
        </div>
    );

    let sensorsContent: ReactNode;
    if (isLoading) {
        sensorsContent = <p className={ui.statusMessage}>Loading sensors...</p>;
    } else if (error) {
        sensorsContent = <p className={ui.statusMessage}>{error}</p>;
    } else if (rows.length === 0) {
        sensorsContent = (
            <div className={styles.empty}>
                <p className={ui.statusMessage}>You have no sensors yet.</p>
                <button type="button" className={`${ui.button} ${ui.buttonPrimary}`} onClick={() => setIsAddOpen(true)}>
                    <PlusIcon size={14} /> Add your first sensor
                </button>
            </div>
        );
    } else {
        sensorsContent = (
            <>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Sensor</th>
                                <th>Type</th>
                                <th>Unit</th>
                                <th>Last reading</th>
                                <th>Status</th>
                                <th><span className={ui.srOnly}>Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={row.sensor.id}>
                                    <td>
                                        <div className={styles.sensorCell}>
                                            <span className={styles.typeIcon}><SensorTypeIcon type={row.sensor.type} size={16} /></span>
                                            <div className={styles.sensorText}>
                                                {renderName(row.sensor)}
                                                {renderId(row.sensor)}
                                            </div>
                                        </div>
                                    </td>
                                    <td><span className={ui.pill}>{getSensorTypeLabel(row.sensor.type)}</span></td>
                                    <td className={styles.unit}>{row.sensor.unit}</td>
                                    <td>{renderReading(row)}</td>
                                    <td><StatusPill status={getStatus(row.latest)} /></td>
                                    <td>{renderActions(row.sensor)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <ul className={styles.mobileList}>
                    {rows.map((row) => (
                        <li key={row.sensor.id} className={`${ui.card} ${styles.mobileCard}`}>
                            <div className={styles.mobileTop}>
                                <span className={styles.typeIcon}><SensorTypeIcon type={row.sensor.type} size={16} /></span>
                                <div className={styles.sensorText}>
                                    {renderName(row.sensor)}
                                    {renderId(row.sensor)}
                                </div>
                                {renderActions(row.sensor)}
                            </div>
                            <div className={styles.mobileBottom}>
                                {renderReading(row)}
                                <div className={styles.mobilePills}>
                                    <span className={ui.pill}>{getSensorTypeLabel(row.sensor.type)}</span>
                                    <StatusPill status={getStatus(row.latest)} />
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </>
        );
    }

    return (
        <div className={ui.page}>
            <Navigation />

            <main className={ui.content}>
                <header className={ui.pageHeader}>
                    <div>
                        <h1 className={ui.title}>My Sensors</h1>
                        <p className={ui.subtitle}>
                            <span className={styles.subtitleDesktop}>
                                {rows.length} {rows.length === 1 ? "sensor" : "sensors"} · Add, rename or remove the devices that send data to LifeSense
                            </span>
                            <span className={styles.subtitleMobile}>
                                {rows.length} {rows.length === 1 ? "sensor" : "sensors"} · {onlineCount} online
                            </span>
                        </p>
                    </div>
                    <div className={styles.headerActions}>
                        {rows.length > 0 && (
                            <span className={`${ui.pill} ${styles.onlinePill}`}>
                                <span className={`${ui.dot} ${ui.dotGreen}`} />
                                {onlineCount} of {rows.length} online
                            </span>
                        )}
                        <button type="button" className={`${ui.button} ${ui.buttonPrimary} ${styles.addButton}`} onClick={() => setIsAddOpen(true)}>
                            <PlusIcon size={14} /> Add sensor
                        </button>
                    </div>
                </header>

                <div className={styles.layout}>
                    <section className={`${ui.card} ${styles.sensorsCard}`} aria-labelledby="sensors-title">
                        <div className={styles.sensorsHeader}>
                            <h2 id="sensors-title" className={styles.sensorsTitle}>
                                Sensors <span className={ui.countBadge}>{rows.length}</span>
                            </h2>
                            <span className={styles.renameHint}>Click a sensor name to rename it</span>
                        </div>

                        {actionError && <p className={`${ui.errorText} ${styles.actionError}`} role="alert">{actionError}</p>}

                        {sensorsContent}

                        <p className={styles.footerNote}>Deleting a sensor also removes all of its measurements.</p>
                    </section>

                    <ApiKeyCard apiKey={apiKey} onChanged={setApiKey} />
                </div>
            </main>

            {isAddOpen && (
                <AddSensorModal
                    onClose={() => setIsAddOpen(false)}
                    onCreated={(sensor) => {
                        setRows((prev) => [...prev, { sensor, latest: null }]);
                        setIsAddOpen(false);
                    }}
                />
            )}

            {sensorToDelete && (
                <DeleteSensorModal
                    sensor={sensorToDelete}
                    onClose={() => setSensorToDelete(null)}
                    onDeleted={(id) => {
                        setRows((prev) => prev.filter((r) => r.sensor.id !== id));
                        setSensorToDelete(null);
                    }}
                />
            )}
        </div>
    );
}
