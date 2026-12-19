import React, { useEffect, useState } from "react";

import {
    CheckCircle2,
    AlertCircle,
    X
} from "lucide-react";

import "./Toast.css";


function Toast({ toast, exiting, onClose }) {

    const [visible, setVisible] = useState(false);

    useEffect(() => {

        if (!toast) {
            setVisible(false);
            return;
        }

        const timer = setTimeout(() => {
            setVisible(true);
        }, 20);

        return () => clearTimeout(timer);

    }, [toast]);

    if (!toast) return null;

    const isError = toast.type === "error";

    return (

        <div
            key={toast.id}
            className={`tf-toast ${
                visible && !exiting ? "tf-toast-visible" : ""
            } ${
                exiting ? "tf-toast-exiting" : ""
            } ${
                isError ? "tf-toast-error" : "tf-toast-success"
            }`}
            role={isError ? "alert" : "status"}
            aria-live={isError ? "assertive" : "polite"}
        >

            <span className="tf-toast-icon">

                {isError
                    ? <AlertCircle size={19} />
                    : <CheckCircle2 size={19} />
                }

            </span>


            <span className="tf-toast-message">
                {toast.message}
            </span>


            <button
                type="button"
                className="tf-toast-close"
                onClick={onClose}
                aria-label="Close notification"
            >
                <X size={17} />
            </button>


            <span className="tf-toast-progress" />

        </div>

    );
}

export default Toast;