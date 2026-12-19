import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";

import Toast from "./Toast";

const ToastContext = createContext(null);

const TOAST_DURATION = 3000;
const EXIT_DURATION = 250;

export function ToastProvider({ children }) {

    const [toast, setToast] = useState(null);
    const [exiting, setExiting] = useState(false);

    const timerRef = useRef(null);
    const exitTimerRef = useRef(null);

    const clearTimers = () => {
        window.clearTimeout(timerRef.current);
        window.clearTimeout(exitTimerRef.current);
    };

    const closeToast = useCallback(() => {

        window.clearTimeout(timerRef.current);

        setExiting(true);

        window.clearTimeout(exitTimerRef.current);

        exitTimerRef.current = window.setTimeout(() => {
            setToast(null);
            setExiting(false);
        }, EXIT_DURATION);

    }, []);

    const showToast = useCallback((message, type = "success") => {

        clearTimers();

        setExiting(false);

        setToast({
            id: Date.now(),
            message,
            type
        });

        timerRef.current = window.setTimeout(() => {

            setExiting(true);

            exitTimerRef.current = window.setTimeout(() => {
                setToast(null);
                setExiting(false);
            }, EXIT_DURATION);

        }, TOAST_DURATION);

    }, []);

    useEffect(() => {

        return () => {
            clearTimers();
        };

    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>

            {children}

            <Toast
                toast={toast}
                exiting={exiting}
                onClose={closeToast}
            />

        </ToastContext.Provider>
    );
}


export function useToast() {

    const context = useContext(ToastContext);

    if (!context) {
        throw new Error(
            "useToast must be used inside ToastProvider"
        );
    }

    return context;
}