import LegalLayout from "../../../components/LegalLayout";
import Link from "next/link";

export default function Terms(){
  const toc = [
    { id: "use", label: "Use of the Site" },
    { id: "accounts", label: "Accounts" },
    { id: "orders", label: "Orders, Pricing & Availability" },
    { id: "shipping", label: "Shipping & Delivery" },
    { id: "warranty", label: "Warranty & Product Condition" },
    { id: "returns", label: "Returns & Refunds" },
    { id: "repairs", label: "Repairs & Services" },
    { id: "buyback", label: "Sell / Buy-back" },
    { id: "coupons", label: "Coupons & Promotions" },
    { id: "liability", label: "Limitation of Liability" },
    { id: "law", label: "Governing Law" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <LegalLayout
      title="Terms of Service"
      subtitle={<><span>Please read these terms carefully before using </span><Link href="/">HornetKart</Link></>}
      updatedAt={new Date().toLocaleDateString()}
      toc={toc}
      hideLeftNav
      simple
    >
      <h2 id="use">Use of the Site</h2>
      <p>
        You agree to use this website for lawful purposes only. You may not attempt to gain unauthorized access, interfere
        with the site’s operation, or misuse any content or functionality.
      </p>

      <h2 id="accounts">Accounts</h2>
      <p>
        To purchase, request repairs, or use buy-back services, you may need an account. You are responsible for maintaining
        the confidentiality of your login credentials and for all activities under your account.
      </p>

      <h2 id="orders">Orders, Pricing & Availability</h2>
      <ul>
        <li>Product listings for <Link href="/" className="text-[var(--primary)] underline underline-offset-2">refurbished</Link> ELV & IT equipment may change without notice due to stock variability.</li>
        <li>Prices are listed in INR and inclusive of applicable taxes unless stated otherwise.</li>
        <li>We reserve the right to cancel or refuse any order due to stock, pricing errors, or suspected fraud.</li>
      </ul>

      <h2 id="shipping">Shipping & Delivery</h2>
      <p>
        Estimated delivery timelines are provided at checkout and may vary by location and courier performance. Risk of loss
        passes to you upon delivery to your address.
      </p>

      <h2 id="warranty">Warranty & Product Condition</h2>
      <p>
        Refurbished products are graded and tested by technicians. Warranty terms (if applicable) are specified on the
        product page or invoice. Warranty excludes damage caused by misuse, liquid ingress, unauthorized repairs or
        modifications.
      </p>

      <h2 id="returns">Returns & Refunds</h2>
      <p>
        Returns are accepted as per our Refund & Return Policy. Items must be returned with all accessories and in the
        condition received. Refund method and timelines are defined in that policy.
      </p>

      <h2 id="repairs">Repairs & Services</h2>
      <p>
        For repair requests, you agree to provide accurate device information and consent to diagnostic procedures. Service
        estimates are indicative; final costs may vary after inspection. We are not responsible for pre-existing faults or
        data loss; please back up your data.
      </p>

      <h2 id="buyback">Sell / Buy-back</h2>
      <p>
        Offers made on sell-to-us requests are subject to physical inspection. We reserve the right to revise or cancel an
        offer if the received item materially differs from the description or has undisclosed faults.
      </p>

      <h2 id="coupons">Coupons & Promotions</h2>
      <ul>
        <li>Coupons are subject to validation, applicability, expiry dates, and usage limits.</li>
        <li>Some coupons may require account login and a minimum cart value; exclusions may apply.</li>
        <li>Only one coupon can be applied per order unless explicitly stated.</li>
      </ul>

      <h2 id="liability">Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, <Link href="/" className="text-[var(--primary)] underline underline-offset-2">HornetKart</Link> shall not be liable for indirect, incidental, special or
        consequential damages arising from your use of the site, products, or services.
      </p>

      <h2 id="law">Governing Law</h2>
      <p>
        These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the
        courts at New Delhi, India.
      </p>

      <h2 id="contact">Contact</h2>
      <p>For questions about these terms, write to <Link href="/contact" className="text-[var(--primary)] underline underline-offset-2">contact@hornetkart.com</Link>.</p>
    </LegalLayout>
  );
}
