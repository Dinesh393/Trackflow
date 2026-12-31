import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    ShieldCheck, Lock, Layers3, Home, Ban, Cookie, Download, Trash2
} from "lucide-react";

import "./LegalPages.css";


function LegalLayout({ title, subtitle, children, currentPage }) {
    const bodyRef = useRef(null);
    const [sections, setSections] = useState([]);
    const [active, setActive] = useState("");
    const locked = useRef(false);

    // Build the contents list from the document and highlight the section being read.
    useEffect(() => {
        const nodes = [...bodyRef.current.querySelectorAll("section[id]")];
        setSections(nodes.map((node) => ({
            id: node.id,
            label: node.querySelector("h2").textContent.replace(/^\d+\.\s*/, "")
        })));

        // A link to a section (for example /terms#account) opens on that section.
        const linked = nodes.find((node) => `#${node.id}` === window.location.hash);
        locked.current = Boolean(linked);
        if (linked) {
            linked.scrollIntoView({ behavior: "auto" });
            setActive(linked.id);
        } else {
            window.scrollTo(0, 0);
        }

        const onScroll = () => {
            // A clicked entry stays selected until the reader scrolls on their own.
            if (locked.current) return;
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            const passed = nodes.filter((node) => node.getBoundingClientRect().top <= window.innerHeight * 0.35);
            setActive((atBottom ? nodes.at(-1) : passed.at(-1) || nodes[0])?.id || "");
        };
        const unlock = () => { locked.current = false; };
        const userInput = ["wheel", "touchstart", "keydown", "mousedown"];

        if (!linked) onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        userInput.forEach((type) => window.addEventListener(type, unlock, { passive: true }));
        return () => {
            window.removeEventListener("scroll", onScroll);
            userInput.forEach((type) => window.removeEventListener(type, unlock));
        };
    }, [currentPage]);

    const choose = (id) => {
        locked.current = true;
        setActive(id);
    };

    const tab = (page, label) => (
        <Link to={`/${page}`} aria-current={currentPage === page ? "page" : undefined}>
            {label}
        </Link>
    );

    return (
        <main className="legal-page">
            <header className="legal-header">
                <Link to="/" className="legal-brand">
                    <span><Layers3 size={20} strokeWidth={2.5} /></span>
                    <b>track<em>flow</em></b>
                </Link>
                <nav aria-label="Legal documents">
                    {tab("terms", "Terms")}
                    {tab("privacy", "Privacy")}
                </nav>
                <Link to="/" className="legal-home">
                    <Home size={16} />
                    Return to home
                </Link>
            </header>

            <section className="legal-hero">
                <div>
                    <h1>{title}</h1>
                    <p>{subtitle}</p>
                    <small>Version 1.1. Last updated December 31, 2026.</small>
                </div>
            </section>

            <div className="legal-layout">
                <aside className="legal-toc">
                    <b>On this page</b>
                    <ol>
                        {sections.map(({ id, label }) => (
                            <li key={id}>
                                <a href={`#${id}`} className={active === id ? "active" : undefined} onClick={() => choose(id)}>{label}</a>
                            </li>
                        ))}
                    </ol>
                </aside>

                <article className="legal-document" ref={bodyRef}>
                    {children}
                </article>
            </div>

            <footer className="legal-footer">
                <span>© {new Date().getFullYear()} TrackFlow. Make progress visible.</span>
                <a href="mailto:hellotrackflow@gmail.com">hellotrackflow@gmail.com</a>
            </footer>
        </main>
    );
}


// TERMS AND CONDITIONS
export function TermsAndConditions() {

    return (
        <LegalLayout
            title="Terms & Conditions"
            subtitle="A few important things to understand before using TrackFlow."
            currentPage="terms"
        >

            <div className="legal-intro">
                Welcome to TrackFlow. These Terms & Conditions explain
                the rules and responsibilities that apply when you
                access or use our platform.
            </div>


            <section id="acceptance">
                <h2>1. Acceptance of Terms</h2>

                <p>
                    By creating an account or using TrackFlow, you
                    acknowledge that you have read and understood these
                    Terms & Conditions and agree to follow them.
                </p>

                <p>
                    If you do not agree with these terms, please do not
                    create an account or use the platform.
                </p>
            </section>


            <section id="eligibility">
                <h2>2. Account Eligibility</h2>

                <p>
                    You must provide accurate information when creating
                    your TrackFlow account. You are responsible for
                    maintaining the accuracy of your account details.
                </p>

                <p>
                    You must be legally capable of entering into an
                    agreement under the laws applicable to you.
                </p>
            </section>


            <section id="account">
                <h2>3. Account Security</h2>

                <p>
                    You are responsible for keeping your login
                    credentials confidential and for activities
                    performed through your account.
                </p>

                <ul>
                    <li>Use a strong and unique password.</li>
                    <li>Do not share your account credentials.</li>
                    <li>Notify us if you suspect unauthorized access.</li>
                    <li>Log out when using a shared device.</li>
                </ul>
            </section>


            <section id="usage">
                <h2>4. Acceptable Use</h2>

                <p>
                    You agree to use TrackFlow responsibly and only
                    for lawful purposes.
                </p>

                <p>You must not:</p>

                <ul>
                    <li>Attempt to gain unauthorized access to the platform.</li>
                    <li>Interfere with the platform's operation or security.</li>
                    <li>Upload malicious code or harmful content.</li>
                    <li>Use the platform for fraudulent or unlawful activities.</li>
                    <li>Misuse another person's account or information.</li>
                </ul>
            </section>


            <section id="data">
                <h2>5. Your Content and Data</h2>

                <p>
                    You retain responsibility for the information and
                    content you add to TrackFlow, including your
                    projects, tasks, workspaces, and daily logs.
                </p>

                <p>
                    You should only upload information that you have
                    the right to use and share. You are responsible for
                    maintaining your own backups of important information.
                </p>
            </section>


            <section id="availability">
                <h2>6. Platform Availability</h2>

                <p>
                    We aim to keep TrackFlow available and functioning
                    properly. However, uninterrupted access cannot be
                    guaranteed.
                </p>

                <p>
                    Maintenance, updates, technical problems, or
                    circumstances beyond our control may temporarily
                    affect availability.
                </p>
            </section>


            <section id="changes">
                <h2>7. Changes to TrackFlow</h2>

                <p>
                    Features, functionality, and services may change
                    over time. We may add, modify, or discontinue
                    features as the platform develops.
                </p>
            </section>


            <section id="termination">
                <h2>8. Account Suspension and Termination</h2>

                <p>
                    Access to TrackFlow may be restricted or suspended
                    if an account is used in violation of these terms
                    or in a way that threatens the security or
                    operation of the platform.
                </p>

                <p>
                    You may stop using TrackFlow at any time. Account
                    deletion and associated data handling will be
                    subject to the applicable privacy and data
                    retention practices.
                </p>
            </section>


            <section id="liability">
                <h2>9. Limitation of Liability</h2>

                <p>
                    To the extent permitted by applicable law,
                    TrackFlow is provided on an as-available basis.
                    We do not guarantee that the platform will always
                    be error-free or uninterrupted.
                </p>

                <p>
                    Nothing in these terms excludes liability that
                    cannot legally be excluded under applicable law.
                </p>
            </section>


            <section id="changes-terms">
                <h2>10. Changes to These Terms</h2>

                <p>
                    These Terms & Conditions may be updated as
                    TrackFlow evolves. When changes are made, the
                    updated version and revision date will be
                    displayed on this page.
                </p>

                <p>
                    Where required, we will ask users to review and
                    accept significant changes before continuing
                    to use the platform.
                </p>
            </section>


            <section id="contact">
                <h2>11. Contact</h2>

                <p>
                    Questions about these terms: <a href="mailto:hellotrackflow@gmail.com">hellotrackflow@gmail.com</a>.
                </p>
            </section>


            <div className="legal-callout">
                <ShieldCheck size={21} />

                <p>
                    Please also review our{" "}
                    <Link to="/privacy">Privacy Policy</Link>
                    {" "}to understand how your information is handled.
                </p>
            </div>

        </LegalLayout>
    );
}


// PRIVACY POLICY
export function PrivacyPolicy() {

    return (
        <LegalLayout
            title="Privacy Policy"
            subtitle="Understand what information TrackFlow handles and how it is used."
            currentPage="privacy"
        >

            <div className="legal-intro">
                This policy explains what TrackFlow collects, why it is
                needed, and how you can download or delete it.
            </div>

            <ul className="legal-glance">
                <li><Ban size={20} /><b>We don’t sell your data</b><span>Your personal information is not for sale.</span></li>
                <li><Cookie size={20} /><b>No advertising cookies</b><span>Browser storage runs sign-in and your preferences.</span></li>
                <li><Download size={20} /><b>Take a copy</b><span>Download your records from Settings.</span></li>
                <li><Trash2 size={20} /><b>Delete your account</b><span>Remove your account and work from Settings.</span></li>
            </ul>

            <section id="information">
                <h2>1. Information we collect</h2>
                <p>We collect what you give us and what is needed to run your account.</p>
                <div className="legal-table">
                    <table>
                        <thead><tr><th>Category</th><th>What it includes</th><th>Why we need it</th></tr></thead>
                        <tbody>
                        <tr><th scope="row">Account</th><td>Name, email, password, and optionally phone, job title and organization</td><td>To create and secure your account</td></tr>
                        <tr><th scope="row">Your work</th><td>Workspaces, projects, tasks, daily logs, calendar events and reports</td><td>To save, show and analyse your work</td></tr>
                        <tr><th scope="row">Messages</th><td>What you send through the contact form</td><td>To answer you</td></tr>
                        <tr><th scope="row">Technical</th><td>Sign-in sessions and IP address</td><td>To run and protect the service</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section id="usage-information">
                <h2>2. How we use it</h2>
                <ul>
                    <li>To create your account, verify your email and reset your password.</li>
                    <li>To save and show your work, and to build analytics and reports.</li>
                    <li>To answer your messages.</li>
                    <li>To keep the service secure and fix problems.</li>
                </ul>
            </section>

            <section id="ai-reports">
                <h2>3. AI reports</h2>
                <p>When you ask for an AI report, the records you selected for it are processed to write the summary, and may be sent to an AI service provider for that purpose. Do not include passwords or other secrets in your entries. Check a generated report before you share it.</p>
            </section>

            <section id="storage">
                <h2>4. Cookies and browser storage</h2>
                <ul>
                    <li>A secure, HttpOnly cookie keeps you signed in.</li>
                    <li>Session storage holds a short-lived access token and your basic account details until the tab is closed or you log out.</li>
                    <li>Local storage remembers your theme, text size and that this browser has signed in.</li>
                </ul>
                <p>We do not use advertising cookies.</p>
            </section>

            <section id="sharing">
                <h2>5. Who we share it with</h2>
                <p>We do not sell your personal information. It is handled by providers that help run TrackFlow (hosting, database, email and AI processing), and may be disclosed where the law requires it. Our pages load fonts from Google Fonts, so Google receives your IP address when they load.</p>
            </section>

            <section id="security">
                <h2>6. Security</h2>
                <p>We use reasonable safeguards to protect your information, but no online service can promise complete security. Use a strong password and log out on shared devices.</p>
            </section>

            <section id="retention">
                <h2>7. Keeping and deleting data</h2>
                <p>We keep your information while your account is open. You can delete your account in Settings, which removes your profile, workspaces, projects, tasks, daily logs and calendar events. Some records may be kept where the law or platform security requires it.</p>
            </section>

            <section id="rights">
                <h2>8. Your choices</h2>
                <ul>
                    <li>Edit your details under Settings, then Profile.</li>
                    <li>Download your records under Settings, then Your data.</li>
                    <li>Delete your account under Settings, then Delete account.</li>
                    <li>Sign out of all devices if you think someone else has access.</li>
                </ul>
                <p>For anything else about your data, email <a href="mailto:hellotrackflow@gmail.com">hellotrackflow@gmail.com</a>.</p>
            </section>

            <section id="children">
                <h2>9. Children</h2>
                <p>TrackFlow is not intended for anyone who is not allowed to use it under the law that applies to them.</p>
            </section>

            <section id="policy-changes">
                <h2>10. Changes to this policy</h2>
                <p>We may update this policy as TrackFlow changes. The latest version and date are shown at the top of this page.</p>
            </section>

            <section id="privacy-contact">
                <h2>11. Contact us</h2>
                <p>Questions about privacy: <a href="mailto:hellotrackflow@gmail.com">hellotrackflow@gmail.com</a>.</p>
            </section>

            <div className="legal-callout">
                <Lock size={21} />

                <p>
                    For information about your responsibilities
                    when using TrackFlow, read our{" "}
                    <Link to="/terms">Terms & Conditions</Link>.
                </p>
            </div>

        </LegalLayout>
    );
}