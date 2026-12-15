import { ReactNode, useEffect } from "react";

import styles from "./Modal.module.css";

interface ModalProps {
    onClose: () => void;
    labelledBy: string;
    children: ReactNode;
    size?: "default" | "small";
}

// dialog over the page, closes on escape or click outside, on mobile it is bottom sheet
function Modal({ onClose, labelledBy, children, size = "default" }: ModalProps) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    return (
        <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div
                className={`${styles.dialog} ${size === "small" ? styles.dialogSmall : ""}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
            >
                {children}
            </div>
        </div>
    );
}

export default Modal;
