
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/passwordResetService";
import "../styles/password-reset.css";

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("This password reset link is invalid.");
            return;
        }

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword.length > 72) {
            setError("Password must not exceed 72 characters.");
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setError("Password is too long. Please use a shorter password.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await resetPassword(token, newPassword);

            setSuccess(true);

            setNewPassword("");
            setConfirmPassword("");

        } catch (err) {
            setError(
                err.message ||
                "This reset link is invalid or has expired. Please request a new one."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="password-page">
            <section className="password-card">

                <Link to="/" className="password-brand">
                    TrackFlow<span>.</span>
                </Link>

                {success ? (
                    <>
                        <div className="password-icon success-icon">✓</div>

                        <h1>Password updated!</h1>

                        <p className="password-description">
                            Your password has been successfully changed.
                            You can now log in using your new password.
                        </p>

                        <Link
                            to="/"
                            className="password-submit password-login-link"
                        >
                            Continue to login
                        </Link>
                    </>
                ) : (
                    <>
                        <div className="password-icon">✦</div>

                        <h1>Create a new password</h1>

                        <p className="password-description">
                            Choose a strong password that you haven't
                            used before.
                        </p>

                        <form onSubmit={handleSubmit}>

                            <label htmlFor="new-password">
                                New password
                            </label>

                            <input
                                id="new-password"
                                type="password"
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />

                            <label htmlFor="confirm-password">
                                Confirm password
                            </label>

                            <input
                                id="confirm-password"
                                type="password"
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                autoComplete="new-password"
                                required
                            />

                            <p className="password-hint">
                                Use at least 8 characters. Maximum 72 UTF-8 bytes.
                            </p>

                            {error && (
                                <div className="password-alert error">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="password-submit"
                            >
                                {loading ? "Updating..." : "Reset password"}
                            </button>

                        </form>
                    </>
                )}

                {!success && (
                    <Link to="/" className="password-back">
                        ← Back to login
                    </Link>
                )}

            </section>
        </main>
    );
}
