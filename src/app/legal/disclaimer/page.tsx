import LegalLayout from "../../../components/LegalLayout";
import Link from "next/link";

export default function DisclaimerPage() {
  const toc = [
    { id: "general", label: "General Information" },
    { id: "no-warranties", label: "No Warranties" },
    { id: "limitation", label: "Limitation of Liability" },
    { id: "product-variation", label: "Product Variations" },
    { id: "third-party", label: "Third‑Party Trademarks" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <LegalLayout
      title="Disclaimer"
      subtitle="Please read this disclaimer carefully before using our website"
      updatedAt={new Date().toLocaleDateString()}
      toc={toc}
      hideLeftNav
      simple
    >
      <h2 id="general">General Information</h2>
      <p>
        The information on this website is provided by <Link href="/" className="text-[var(--primary)] underline underline-offset-2">HornetKart</Link> for general informational purposes only. While we
        strive to keep content accurate and up to date, we make no guarantees of completeness or timeliness.
      </p>

      <h2 id="no-warranties">No Warranties</h2>
      <p>
        All information is provided in good faith; however, we make no representation or warranty of any kind, express
        or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any
        information on the site.
      </p>

      <h2 id="limitation">Limitation of Liability</h2>
      <p>
        Under no circumstance shall we have any liability to you for any loss or damage of any kind incurred as a result
        of the use of the site or reliance on any information provided. Your use of the site and reliance on any
        information is solely at your own risk.
      </p>

      <h2 id="product-variation">Product Variations</h2>
      <p>
        Product images are for illustration only. Actual products may vary based on available stock and refurbishment
        conditions. Specifications are subject to change without prior notice.
      </p>

      <h2 id="third-party">Third‑Party Trademarks</h2>
      <p>
        All trademarks and logos are the property of their respective owners. Use of these names, trademarks, and brands
        does not imply endorsement.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        If you have questions about this disclaimer, please contact us at
        <Link className="ml-1 text-[var(--primary)] underline underline-offset-2" href="/contact">contact@hornetkart.com</Link>.
      </p>
    </LegalLayout>
  );
}
