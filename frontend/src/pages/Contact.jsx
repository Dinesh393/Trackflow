import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Copy, Send } from "lucide-react";

import { apiRequest } from "../api/api";
import { useToast } from "../components/notifications/ToastContext";
import "./Contact.css";

const SUPPORT_EMAIL = "hellotrackflow@gmail.com";

function Contact() {
    const { user } = useOutletContext() || {};
    const { showToast } = useToast();

    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!subject.trim() || !message.trim()) {
            showToast("Please fill in the subject and message.", "error");
            return;
        }

        try {
            setSending(true);
            await apiRequest("/api/contact", {
                method: "POST",
                body: JSON.stringify({ subject: subject.trim(), message: message.trim() })
            });
            setSubject("");
            setMessage("");
            showToast("Message sent. We'll reply to your email.", "success");
        } catch (error) {
            showToast(error.message || "Unable to send your message.", "error");
        } finally {
            setSending(false);
        }
    };

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(SUPPORT_EMAIL);
            showToast("Email address copied.", "success");
        } catch {
            showToast("Unable to copy. Please select the address and copy it.", "error");
        }
    };

    return (
        <section className="contact-page">
            <header>
                <span className="contact-eyebrow">GET IN TOUCH</span>
                <h1>Contact Us</h1>
                <p>Facing a problem or have an idea? Write to us.</p>
            </header>

            <form className="contact-card" onSubmit={handleSubmit}>
                <div className="contact-row">
                    <label>
                        Name
                        <input type="text" value={name} readOnly />
                    </label>
                    <label>
                        Your email
                        <input type="email" value={user?.email || ""} readOnly />
                    </label>
                </div>

                <label>
                    Subject
                    <input
                        type="text"
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder="What is this about?"
                        maxLength={150}
                        required
                    />
                </label>

                <label>
                    Message
                    <textarea
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Tell us which page you were on and what happened."
                        maxLength={3000}
                        rows={6}
                        required
                    />
                    <span className="contact-count">{message.length}/3000</span>
                </label>

                <div className="contact-actions">
                    <button type="submit" className="contact-primary" disabled={sending}>
                        <Send size={16} />
                        {sending ? "Sending..." : "Send message"}
                    </button>
                </div>
            </form>

            <div className="contact-direct">
                <span>Or email us at <strong>{SUPPORT_EMAIL}</strong></span>
                <button type="button" onClick={copyEmail}>
                    <Copy size={14} />
                    Copy
                </button>
            </div>
        </section>
    );
}

export default Contact;
