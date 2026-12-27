import { useOutletContext } from "react-router-dom";
import { Copy, Mail, Send } from "lucide-react";

import { useToast } from "../components/notifications/ToastContext";
import "./Contact.css";

const SUPPORT_EMAIL = "hellotrackflow@gmail.com";

function Contact() {
    const { user } = useOutletContext() || {};
    const { showToast } = useToast();

    const subject = encodeURIComponent("TrackFlow support");
    const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
    const body = encodeURIComponent(
        `Hi TrackFlow team,\n\n(Describe your problem here)\n\nName: ${name}\nAccount email: ${user?.email || ""}`
    );

    // Gmail in the browser works even when no mail app is set up.
    const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${subject}&body=${body}`;
    const mailLink = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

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

            <div className="contact-card">
                <span className="contact-label">Support email</span>
                <strong>{SUPPORT_EMAIL}</strong>

                <div className="contact-actions">
                    <a className="contact-primary" href={gmailLink} target="_blank" rel="noreferrer">
                        <Send size={16} />
                        Write in Gmail
                    </a>
                    <a href={mailLink}>
                        <Mail size={16} />
                        Open mail app
                    </a>
                    <button type="button" onClick={copyEmail}>
                        <Copy size={16} />
                        Copy email
                    </button>
                </div>

                <p className="contact-tip">
                    Tell us which page you were on and what happened. A screenshot helps too.
                </p>
            </div>
        </section>
    );
}

export default Contact;
