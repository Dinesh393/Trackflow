import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
    CheckCircle2,
    XCircle,
    LoaderCircle,
    Mail
} from "lucide-react";

import "./EmailVerification.css";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

function EmailVerification() {

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("");

    useEffect(() => {

        if (!token) {
            setStatus("error");
            setMessage("The verification link is missing its token.");
            return;
        }

        let active = true;

        const verifyEmail = async () => {

            try {

                const response = await fetch(
                    `${API_BASE_URL}/api/auth/verify-email?token=${encodeURIComponent(token)}`,
                    {
                        method: "GET",
                        headers: {
                            "Accept": "application/json"
                        }
                    }
                );

                const responseText = await response.text();

                console.log("Verification HTTP status:", response.status);
                console.log("Verification response:", responseText);

                let data = {};

                if (responseText.trim()) {
                    try {
                        data = JSON.parse(responseText);
                    } catch {
                        throw new Error(
                            "Backend returned an invalid response."
                        );
                    }
                }

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        data.error ||
                        "Unable to verify your email."
                    );
                }

                if (active) {
                    setStatus("success");

                    setMessage(
                        data.message ||
                        "Your email has been successfully verified. You can now log in."
                    );
                }

            } catch (error) {

                if (active) {
                    setStatus("error");
                    setMessage(error.message);
                }

            }
        };

        verifyEmail();

        return () => {
            active = false;
        };

    }, [token]);

    return (
        <main className="verification-page">

            <div className="verification-card">

                <div className="verification-logo">
                    <Mail size={25} />
                </div>

                {status === "loading" && (
                    <>
                        <LoaderCircle
                            className="verification-spinner"
                            size={38}
                        />

                        <h1>Verifying your email</h1>

                        <p>
                            Please wait while we confirm your email address.
                        </p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <CheckCircle2
                            className="verification-success-icon"
                            size={48}
                        />

                        <h1>Email verified!</h1>

                        <p>{message}</p>

                        <Link to="/" className="verification-button">
                            Continue to TrackFlow
                        </Link>
                    </>
                )}

                {status === "error" && (
                    <>
                        <XCircle
                            className="verification-error-icon"
                            size={48}
                        />

                        <h1>Verification unsuccessful</h1>

                        <p>{message}</p>

                        <Link to="/" className="verification-button">
                            Return to TrackFlow
                        </Link>
                    </>
                )}

            </div>

        </main>
    );
}

export default EmailVerification;