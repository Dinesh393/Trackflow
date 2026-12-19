import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import "./ConfirmDialog.css";

function ConfirmDialog({
    isOpen,
    title = "Are you sure?",
    message = "This action cannot be undone.",
    confirmText = "Delete",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    loading = false
}) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !loading) {
                onCancel();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, loading, onCancel]);

    if (!isOpen) return null;

    return (
        <div
            className="tf-confirm-overlay"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !loading
                ) {
                    onCancel();
                }
            }}
        >
            <div
                className="tf-confirm-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="tf-confirm-title"
                aria-describedby="tf-confirm-message"
            >
                <button
                    className="tf-confirm-close"
                    onClick={onCancel}
                    disabled={loading}
                    aria-label="Close confirmation"
                >
                    <X size={19} />
                </button>

                <div className="tf-confirm-icon">
                    <AlertTriangle size={25} />
                </div>

                <h2 id="tf-confirm-title">{title}</h2>

                <p id="tf-confirm-message">{message}</p>

                <div className="tf-confirm-actions">
                    <button
                        type="button"
                        className="tf-confirm-cancel"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        className="tf-confirm-delete"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;