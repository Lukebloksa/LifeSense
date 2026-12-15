import { FormEvent, useState } from "react";

import ui from "../../styles/ui.module.css";
import styles from "./SensorsPage.module.css";
import Modal from "../../components/ui/modal/Modal";
import { TrashIcon } from "../../components/ui/icons/Icons";
import { deleteSensor } from "../../api/sensors";
import { Sensor } from "../../api/dashboard";

interface DeleteSensorModalProps {
    sensor: Sensor;
    onClose: () => void;
    onDeleted: (sensorId: string) => void;
}

// asks user to type sensor name before deleting it
function DeleteSensorModal({ sensor, onClose, onDeleted }: DeleteSensorModalProps) {
    const [confirmName, setConfirmName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const canDelete = confirmName.trim() === sensor.name.trim();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!canDelete) return;
        setIsDeleting(true);
        setError(null);
        try {
            await deleteSensor(sensor.id);
            onDeleted(sensor.id);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Deleting sensor failed.");
            setIsDeleting(false);
        }
    };

    return (
        <Modal onClose={onClose} labelledBy="delete-sensor-title" size="small">
            <form onSubmit={handleSubmit} className={styles.modalForm}>
                <div className={styles.dangerIcon}>
                    <TrashIcon size={22} />
                </div>
                <div>
                    <h2 id="delete-sensor-title" className={styles.dangerTitle}>Delete “{sensor.name}”?</h2>
                    <p className={styles.dangerText}>
                        The sensor and all of its measurements will be permanently deleted. Devices sending
                        data with its ID will stop working. This can’t be undone.
                    </p>
                </div>

                <label className={ui.field}>
                    <span className={ui.label}>Type the sensor name to confirm</span>
                    <input
                        className={ui.input}
                        value={confirmName}
                        onChange={(e) => setConfirmName(e.target.value)}
                        placeholder={sensor.name}
                        autoFocus
                    />
                </label>

                {error && <p className={ui.errorText} role="alert">{error}</p>}

                <div className={styles.modalActions}>
                    <button type="button" className={`${ui.button} ${ui.buttonSecondary}`} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={`${ui.button} ${ui.buttonDanger}`} disabled={!canDelete || isDeleting}>
                        <TrashIcon size={14} />
                        {isDeleting ? "Deleting..." : "Delete sensor"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default DeleteSensorModal;
