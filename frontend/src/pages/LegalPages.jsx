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
                    TRACKFLOW · LEGAL
                </div>

                <h1>{title}</h1>

                <p>{subtitle}</p>

                <div className="legal-meta">
                    <span>Version 1.0</span>
                    <span className="legal-meta-dot"></span>
                    <span>Last updated: December 21, 2026</span>
                </div>

            </section>


            <div className="legal-content-layout">

                <aside className="legal-sidebar">

                    <div className="legal-sidebar-title">
                        LEGAL DOCUMENTS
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
                    If you have questions about these Terms &
                    Conditions, please contact the TrackFlow team
                    through the official support channel once
                    published.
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
                Your privacy matters to us. This Privacy Policy
                describes the categories of information TrackFlow
                may collect, how that information is used, and the
                choices available to you.
            </div>


            <section id="information">
                <h2>1. Information We Collect</h2>

                <p>
                    When you use TrackFlow, we may collect the
                    following categories of information:
                </p>

                <h3>Account information</h3>

                <ul>
                    <li>First and last name.</li>
                    <li>Email address.</li>
                    <li>Phone number, if provided.</li>
                    <li>Job title and organization, if provided.</li>
                    <li>Account credentials and account status.</li>
                </ul>

                <h3>Information you create</h3>

                <ul>
                    <li>Workspace and project information.</li>
                    <li>Tasks and task details.</li>
                    <li>Daily work logs and descriptions.</li>
                    <li>Calendar entries and activity information.</li>
                    <li>Reports and other information you enter.</li>
                </ul>

                <h3>Technical information</h3>

                <p>
                    We may process technical information needed to
                    operate, maintain, and secure the platform,
                    such as authentication information and
                    application activity.
                </p>
            </section>


            <section id="usage-information">
                <h2>2. How We Use Your Information</h2>

                <p>Your information may be used to:</p>

                <ul>
                    <li>Create and manage your account.</li>
                    <li>Authenticate your identity.</li>
                    <li>Provide TrackFlow features and functionality.</li>
                    <li>Save and display your projects, tasks, and logs.</li>
                    <li>Generate analytics and reports.</li>
                    <li>Maintain platform security and reliability.</li>
                    <li>Respond to support requests.</li>
                    <li>Improve the platform and fix technical issues.</li>
                </ul>
            </section>


            <section id="storage">
                <h2>3. Data Storage and Security</h2>

                <p>
                    TrackFlow uses application infrastructure and
                    database services to store and process information.
                    Authentication information is used to help protect
                    access to your account.
                </p>

                <p>
                    We aim to use reasonable technical and
                    organizational safeguards to protect information
                    against unauthorized access, alteration,
                    disclosure, or destruction.
                </p>

                <p>
                    However, no internet-based service or storage
                    system can be guaranteed to be completely secure.
                </p>
            </section>


            <section id="sharing">
                <h2>4. Information Sharing</h2>

                <p>
                    We do not intend to sell your personal information.
                    Information may be shared when reasonably necessary
                    to operate TrackFlow, including:
                </p>

                <ul>
                    <li>
                        Infrastructure and database providers that
                        support the platform.
                    </li>

                    <li>
                        Service providers used for authentication,
                        communication, or application operations.
                    </li>

                    <li>
                        Authorities or other parties where disclosure
                        is required by applicable law.
                    </li>
                </ul>

                <p>
                    We aim to limit information shared with service
                    providers to what is necessary for their role.
                </p>
            </section>


            <section id="retention">
                <h2>5. Data Retention</h2>

                <p>
                    We retain information for as long as reasonably
                    necessary to provide the service, maintain
                    accounts, meet legal obligations, resolve
                    disputes, and protect the platform.
                </p>

                <p>
                    Retention periods may vary depending on the type
                    of information and applicable requirements.
                </p>
            </section>


            <section id="cookies">
                <h2>6. Cookies and Session Information</h2>

                <p>
                    TrackFlow currently uses browser session storage
                    to maintain authentication information and
                    user session details.
                </p>

                <p>
                    Session storage is held in your browser and is
                    cleared when the browser session is ended or
                    the stored information is removed.
                </p>

                <p>
                    Browser settings and extensions may affect how
                    locally stored information is handled.
                </p>
            </section>


            <section id="rights">
                <h2>7. Your Privacy Choices</h2>

                <p>
                    Depending on applicable law, you may have rights
                    relating to your personal information, including:
                </p>

                <ul>
                    <li>Requesting access to your personal information.</li>
                    <li>Requesting correction of inaccurate information.</li>
                    <li>Requesting deletion where legally applicable.</li>
                    <li>Raising concerns about how information is handled.</li>
                </ul>

                <p>
                    Requests may be subject to identity verification
                    and applicable legal requirements.
                </p>
            </section>


            <section id="children">
                <h2>8. Children's Privacy</h2>

                <p>
                    TrackFlow is not intended for children who are
                    prohibited from using the service under applicable
                    law. We do not knowingly collect personal
                    information in violation of applicable age
                    requirements.
                </p>
            </section>


            <section id="third-party">
                <h2>9. Third-Party Services</h2>

                <p>
                    TrackFlow may rely on third-party infrastructure
                    or services to operate. Those providers may have
                    their own privacy policies and practices.
                </p>

                <p>
                    We encourage users to review the applicable
                    privacy information of third-party services
                    where relevant.
                </p>
            </section>


            <section id="policy-changes">
                <h2>10. Changes to This Policy</h2>

                <p>
                    This Privacy Policy may be updated as TrackFlow
                    develops or as legal requirements change.
                    The latest version and revision date will be
                    displayed on this page.
                </p>
            </section>


            <section id="privacy-contact">
                <h2>11. Contact Us</h2>

                <p>
                    For privacy-related questions or requests,
                    please contact the TrackFlow team through
                    the official support channel once published.
                </p>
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