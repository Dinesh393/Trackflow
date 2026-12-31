import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    ShieldCheck,
    FileText,
    Lock,
    Layers3
} from "lucide-react";

import "./LegalPages.css";


function LegalLayout({
    title,
    subtitle,
    icon: Icon,
    children,
    currentPage
}) {
    const navigate = useNavigate();

    return (
        <main className="legal-page">

            <header className="site-header">

                <Link to="/" className="brand">
                    <span className="brand-mark">
                        <Layers3 size={20} strokeWidth={2.5} />
                    </span>

                    <span>
                        track<span>flow</span>
                    </span>
                </Link>

                <button
                    className="legal-back-button"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft size={16} />
                    Go back
                </button>

            </header>


            <section className="legal-hero">

                <div className="legal-hero-icon">
                    <Icon size={25} />
                </div>

                <div className="legal-eyebrow">
                    TrackFlow legal
                </div>

                <h1>{title}</h1>

                <p>{subtitle}</p>

                <div className="legal-meta">
                    <span>Version 1.1</span>
                    <span className="legal-meta-dot"></span>
                    <span>Last updated: December 31, 2026</span>
                </div>

            </section>


            <div className="legal-content-layout">

                <aside className="legal-sidebar">

                    <div className="legal-sidebar-title">
                        Legal documents
                    </div>

                    <Link
                        to="/terms"
                        className={
                            currentPage === "terms"
                                ? "legal-nav-link active"
                                : "legal-nav-link"
                        }
                    >
                        <FileText size={17} />
                        Terms & Conditions
                    </Link>

                    <Link
                        to="/privacy"
                        className={
                            currentPage === "privacy"
                                ? "legal-nav-link active"
                                : "legal-nav-link"
                        }
                    >
                        <ShieldCheck size={17} />
                        Privacy Policy
                    </Link>

                    <div className="legal-sidebar-note">
                        <Lock size={17} />

                        <p>
                            Your trust matters. We aim to handle your
                            information responsibly and transparently.
                        </p>
                    </div>

                </aside>


                <article className="legal-document">

                    {children}

                    <div className="legal-document-footer">

                        <Link to="/">
                            <ArrowLeft size={16} />
                            Back to TrackFlow
                        </Link>

                        {currentPage === "terms" ? (
                            <Link to="/privacy">
                                Privacy Policy
                                <ArrowRight size={16} />
                            </Link>
                        ) : (
                            <Link to="/terms">
                                Terms & Conditions
                                <ArrowRight size={16} />
                            </Link>
                        )}

                    </div>

                </article>

            </div>


            <footer className="legal-footer">
                <span>© {new Date().getFullYear()} TrackFlow.</span>
                <span>Make progress visible.</span>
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
            icon={FileText}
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
            icon={ShieldCheck}
            currentPage="privacy"
        >

            <div className="legal-intro">
                This policy explains what TrackFlow collects, why it is
                needed, and how you can download or delete it.
            </div>

            <section id="information">
                <h2>1. Information we collect</h2>
                <p>We collect what you give us and what is needed to run your account:</p>
                <ul>
                    <li>Account details: name, email address and password, plus phone number, job title and organization if you add them.</li>
                    <li>Your work: workspaces, projects, tasks, daily logs, calendar events and reports.</li>
                    <li>Messages you send us through the contact form.</li>
                    <li>Technical data, such as sign-in sessions and IP address, used to run and protect the service.</li>
                </ul>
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