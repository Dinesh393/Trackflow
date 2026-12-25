
import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/passwordResetService";
import "../styles/password-reset.css";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await forgotPassword(email.trim());

            setMessage(
                response?.message ||
                "If an account exists and is eligible, password reset instructions will be sent."
            );

        } catch (err) {
            setError(
                err.message || "Unable to process your request. Please try again."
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

                <div className="password-icon">↗</div>

                <h1>Forgot your password?</h1>

                <p className="password-description">
                    No worries. Enter your registered email address
                    and we'll send you a link to reset your password.
                </p>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="forgot-email">
                        Email address
                    </label>

                    <input
                        id="forgot-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    {error && (
                        <div className="password-alert error">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="password-alert success">
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="password-submit"
                    >
                        {loading ? "Sending..." : "Send reset link"}
                    </button>

                </form>

                <Link to="/" className="password-back">
                    ← Back to login
                </Link>

            </section>
        </main>
    );
}
