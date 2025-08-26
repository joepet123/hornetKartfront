import LegalLayout from "../../../components/LegalLayout";
import Link from "next/link";

export default function Refund(){
  const toc = [
    { id: "eligibility", label: "Eligibility" },
    { id: "window", label: "Return window" },
    { id: "condition", label: "Item condition" },
    { id: "process", label: "How to return" },
    { id: "nonreturnable", label: "Non-returnable" },
    { id: "refunds", label: "Refunds timeline & method" },
    { id: "exchange", label: "Replacement/Exchange" },
    { id: "shipping", label: "Return shipping" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <LegalLayout
      title="Refund & Return Policy"
      subtitle={<><span>Hassle-free returns for </span><Link href="/">refurbished</Link><span> ELV & IT equipment</span></>}
      updatedAt={new Date().toLocaleDateString()}
      toc={toc}
      hideLeftNav
      simple
    >
      <h2 id="eligibility">Eligibility</h2>
      <p>
        Returns are accepted for <Link href="/" className="text-[var(--primary)] underline underline-offset-2">refurbished</Link> products that arrive defective, significantly not as described, or with
        transit damage reported within the specified window. Please retain original packaging and invoice.
      </p>

      <h2 id="window">Return window</h2>
      <p>
        You must raise a return request within 7 days of delivery. After 7 days, warranty/service (if applicable)
        may apply instead of return.
      </p>

      <h2 id="condition">Item condition</h2>
      <ul>
        <li>Include all accessories, cables, adapters, and freebies received.</li>
        <li>Item should be in the same cosmetic condition as delivered (normal inspection allowed).</li>
        <li>Serial numbers and barcodes must be intact and match our records.</li>
      </ul>

      <h2 id="process">How to return</h2>
      <ol>
        <li>Submit a request via your Orders page or email <Link href="/contact" className="text-[var(--primary)] underline underline-offset-2">contact@hornetkart.com</Link> with order ID, photos, and issue details.</li>
        <li>We will verify and issue a pickup or provide a return address.</li>
        <li>Once received, our technicians will test the item (typically 2–4 business days).</li>
        <li>Approved returns will be refunded or replaced as per your preference and stock availability.</li>
      </ol>

      <h2 id="nonreturnable">Non-returnable items</h2>
      <ul>
        <li>Items damaged due to misuse, liquid ingress, or unauthorized repair/modifications.</li>
        <li>Consumables (e.g., batteries) beyond DOA unless covered by specific warranty terms.</li>
        <li>Software/licenses once delivered.</li>
      </ul>

      <h2 id="refunds">Refunds timeline & method</h2>
      <p>
        Once approved, refunds are initiated to the original payment method within 5–7 business days. Bank/card
        processing times may add additional days. For COD orders, refunds are processed to a provided bank account.
      </p>

      <h2 id="exchange">Replacement/Exchange</h2>
      <p>
        If the same model is unavailable, you may opt for an equivalent item or a refund. Price differences will be
        settled accordingly.
      </p>

      <h2 id="shipping">Return shipping</h2>
      <p>
        For approved DOA/defective cases within the window, return shipping is covered by us. For other scenarios, a
        return fee may apply or you may arrange self-ship as instructed by support.
      </p>

      <h2 id="contact">Contact</h2>
      <p>Need help? Write to <Link href="/contact" className="text-[var(--primary)] underline underline-offset-2">contact@hornetkart.com</Link> with your order ID.</p>
    </LegalLayout>
  );
}
