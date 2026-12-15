import { FormEvent, useState } from "react";

import ui from "../../styles/ui.module.css";
import styles from "./SensorsPage.module.css";
import Modal from "../../components/ui/modal/Modal";
import { CheckIcon, CloseIcon, PlusIcon } from "../../components/ui/icons/Icons";
import { SENSOR_TYPES } from "../../data/sensorTypes";
import { createSensor } from "../../api/sensors";
import { Sensor } from "../../api/dashboard";

interface AddSensorModalProps {
    onClose: () => void;
    onCreated: (sensor: Sensor) => void;
}

// form for new sensor, unit is set automatically from type
function AddSensorModal({ onClose, onCreated }: AddSensorModalProps) {
    const [name, setName] = useState("");
    const [type, setType] = useState(SENSOR_TYPES[0].value);
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const unit = SENSOR_TYPES.find((option) => option.value === type)?.unit ?? "";

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError("Please enter a name.");
            return;
        }
        setIsSaving(true);
        setError(null);
        try {
            const sensor = await createSensor({ name: name.trim(), type, unit });
            onCreated(sensor);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Creating sensor failed.");
            setIsSaving(false);
        }
    };

    return (
        <Modal onClose={onClose} labelledBy="add-sensor-title">
            <form onSubmit={handleSubmit} className={styles.modalForm}>
                <div className={styles.modalHeader}>
                    <div>
                        <h2 id="add-sensor-title" className={ui.cardTitle}>Add sensor</h2>
                        <p className={ui.cardSubtitle}>Create a sensor, then connect your device with its ID.</p>
                    </div>
                    <button type="button" className={`${ui.iconButton} ${ui.iconButtonGhost}`} onClick={onClose} aria-label="Close">
                        <CloseIcon />
                    </button>
                </div>

                <label className={ui.field}>
                    <span className={ui.label}>Name</span>
                    <input
                        className={ui.input}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Bedroom"
                        maxLength={100}
                        autoFocus
                    />
                </label>

                <label className={ui.field}>
                    <span className={ui.label}>Type</span>
                    <select className={ui.select} value={type} onChange={(e) => setType(e.target.value)}>
                        {SENSOR_TYPES.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                </label>

                <label className={ui.field}>
                    <span className={ui.label}>Unit</span>
                    <input className={ui.input} value={unit} readOnly />
                    <p className={ui.hint}>Set automatically from the type.</p>
                </label>

                <div className={styles.typeChips}>
                    {SENSOR_TYPES.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            className={`${ui.pill} ${styles.typeChip} ${option.value === type ? styles.typeChipActive : ""}`}
                            onClick={() => setType(option.value)}
                            aria-pressed={option.value === type}
                        >
                            {option.value === type && <CheckIcon size={12} />}
                            {option.label}
                        </button>
                    ))}
                </div>

                {error && <p className={ui.errorText} role="alert">{error}</p>}

                <div className={styles.modalActions}>
                    <button type="button" className={`${ui.button} ${ui.buttonSecondary}`} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={`${ui.button} ${ui.buttonPrimary}`} disabled={isSaving}>
                        <PlusIcon size={14} />
                        {isSaving ? "Creating..." : "Create sensor"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default AddSensorModal;
