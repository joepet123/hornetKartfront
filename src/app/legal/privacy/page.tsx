import LegalLayout from "../../../components/LegalLayout";
import Link from "next/link";

export default function Privacy() {
  const toc = [
    { id: "introduction", label: "Introduction" },
    { id: "data-we-collect", label: "Information We Collect" },
    { id: "how-we-use", label: "How We Use Your Information" },
    { id: "cookies", label: "Cookies & Tracking" },
    { id: "sharing", label: "Sharing with Third Parties" },
    { id: "security", label: "Data Security" },
    { id: "retention", label: "Data Retention" },
    { id: "your-rights", label: "Your Rights" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle={<><span>How we collect, use, and protect your information at </span><Link href="/">HornetKart</Link></>}
      updatedAt={new Date().toLocaleDateString()}
      toc={toc}
      hideLeftNav
      simple
    >
      <p className="!mt-0 text-gray-700">
        This Privacy Policy explains how <Link href="/" className="text-[var(--primary)] underline underline-offset-2">HornetKart</Link> ("we", "us") collects and processes personal information when you
        browse our website, create an account, place orders for <Link href="/" className="text-[var(--primary)] underline underline-offset-2">refurbished</Link> ELV & IT equipment, submit repair requests,
        or use sell/buy-back services.
      </p>

      <h2 id="introduction">Introduction</h2>
      <p>
        We are committed to creating a safe and secure online environment for our clients and website visitors. This
        policy outlines our practices and may be updated periodically to reflect changes in our services or legal
        obligations.
      </p>

      <h2 id="data-we-collect">Information We Collect</h2>
      <ul>
        <li>Account data: name, email, phone number, password (hashed).</li>
        <li>Order & payment data: shipping/billing addresses, items purchased, transaction/reference IDs.</li>
        <li>Repair/Service data: device details, issues reported, service communications.</li>
        <li>Sell-to-us data: product details, photos, condition notes, offer/negotiation history.</li>
        <li>Technical data: IP address, device/browser info, logs, and cookies for session integrity and analytics.</li>
      </ul>

      <h2 id="how-we-use">How We Use Your Information</h2>
      <ul>
        <li>Register and authenticate your account.</li>
        <li>Process orders, deliveries, warranty and returns.</li>
        <li>Validate and apply coupons and offers.</li>
        <li>Manage repair/service and sell/buy-back requests.</li>
        <li>Provide support and communicate status updates.</li>
        <li>Improve performance, security, and user experience.</li>
        <li>Comply with legal obligations (tax, invoicing, fraud prevention).</li>
      </ul>

      <h2 id="cookies">Cookies & Tracking</h2>
      <p>
        We use essential cookies for session and cart functionality, and may use analytics/performance cookies to
        understand usage. You can control cookies through your browser settings. Some features may not function without
        essential cookies.
      </p>

      <h2 id="sharing">Sharing with Third Parties</h2>
      <p>
        We may share data with trusted providers strictly for: payment processing, logistics/shipping,
        communications, analytics, and IT/security. We do not sell your personal information.
      </p>

      <h2 id="security">Data Security</h2>
      <p>
        We implement reasonable technical and organizational measures to protect your data. No method of transmission
        over the Internet is 100% secure; we continuously improve our safeguards.
      </p>

      <h2 id="retention">Data Retention</h2>
      <p>
        We retain data for as long as necessary to fulfill orders and services, meet legal requirements, resolve
        disputes, and enforce agreements. When no longer required, data is securely deleted or anonymized.
      </p>

      <h2 id="your-rights">Your Rights</h2>
      <p>
        Subject to laws, you may request access, correction, deletion, or restriction of your personal data. You may
        also object to certain processing and withdraw consent where applicable.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        For privacy questions or requests, contact us at <Link href="/contact" className="text-[var(--primary)] underline underline-offset-2">contact@hornetkart.com</Link>.
      </p>
    </LegalLayout>
  );
}
