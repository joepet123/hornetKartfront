"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import QuickLinksBar from "../../components/QuickLinksBar";
import FaqList from "../../components/FaqList";

export default function BulkOrdersPage() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); 
    setMsg(null);
    
    // Check if consent is checked
    if (!consentChecked) {
      setMsg({ type: 'error', text: 'Please agree to the Terms & Conditions to continue.' });
      return;
    }
    
    setLoading(true);
    
    // Store form reference before async operation
    const form = e.currentTarget;
    const fd = new FormData(form);
    
    try {
      const res = await api.post(
        "/bulk-order-requests",
        Object.fromEntries(fd.entries()),
        { validateStatus: () => true }
      );
      
      if (res.status === 200 || res.status === 201) {
        // Success - show modal and reset form
        setShowSuccessModal(true);
        form.reset();
      } else {
        setMsg({ type: 'error', text: res.data?.message || 'Failed to submit.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to submit.' });
    } finally { 
      setLoading(false); 
    }
  }
  
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-3">Bulk Orders & B2B Procurement</h1>
          <p className="hk-subheading max-w-2xl mx-auto">Get competitive quotes, assured quality, and PAN-India logistics for all ELV & IT equipment requirements.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <div className="container mx-auto px-4 hk-section-gap">
        <section className="max-w-5xl mx-auto">
          <h2 className="hk-section-title mb-6">Request a <span className="hk-underline">Bulk</span> Quote</h2>
          <form onSubmit={submit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input name="name" placeholder="Full name" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="email" type="email" placeholder="Email" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="phone" placeholder="Phone" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="company_name" placeholder="Company name" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <input name="product_type" placeholder="Product type" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="quantity" type="number" placeholder="Quantity" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="budget" type="number" placeholder="Budget" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
          </div>
          <textarea name="requirements" placeholder="Requirements / Description" className="border-2 border-gray-300 rounded-lg px-3 py-2 w-full h-28 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            
            {/* Terms and Conditions */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="bulk-consent"
                  name="consent"
                  required
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-1"
                />
                <label htmlFor="bulk-consent" className="text-sm text-gray-700 leading-relaxed">
                  I agree to the{" "}
                  <a href="/terms" className="text-blue-600 hover:text-blue-800 underline">
                    Terms & Conditions
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline">
                    Privacy Policy
                  </a>
                  . I consent to HornetKart processing my bulk order request and understand that my business information will be handled confidentially for quotation purposes.
                </label>
              </div>
            </div>

            <button disabled={loading || !consentChecked} className="w-full bg-[var(--primary)] text-white py-3 px-8 rounded-lg hover:bg-[var(--primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
              {loading ? 'Submitting...' : 'Submit Bulk Order Request'}
            </button>
            
            {msg && (
              <div
                role="alert"
                className={`mt-3 rounded-md border p-3 text-sm ${
                  msg.type === 'success'
                    ? 'border-green-300 bg-green-50 text-green-800'
                    : 'border-red-300 bg-red-50 text-red-800'
                }`}
              >
                {msg.text}
              </div>
            )}
          </form>

          {/* Why choose */}
          <div className="mt-10">
            <h3 className="hk-section-title mb-6">Why <span className="hk-underline">HornetKart?</span></h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">Competitive pricing</div>
                <div className="text-gray-600">Best quotes for large volumes</div>
              </div>
              <div className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">Dedicated manager</div>
                <div className="text-gray-600">Single point of contact end-to-end</div>
              </div>
              <div className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">PAN-India logistics</div>
                <div className="text-gray-600">Reliable shipping and coordination</div>
              </div>
            </div>
          </div>

          {/* FAQs */}
          <div className="mt-12" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
            <h3 className="hk-section-title mb-6"><span className="hk-underline">FAQs</span></h3>
            <FaqList
              items={[
                { q: 'Do you accept bulk orders for refurbished IT equipment?', a: 'Yes, we provide refurbished laptops, servers, desktops, CCTV systems, and networking components in bulk.' },
                { q: 'What are the benefits of placing bulk IT orders?', a: 'Bulk orders help businesses save more with discounted pricing, warranty coverage, and priority shipping.' },
                { q: 'Who can place bulk orders?', a: 'We cater to schools, corporates, startups, government institutions, and resellers.' },
                { q: 'Do you offer special discounts for bulk buyers?', a: 'Yes, bulk buyers receive exclusive pricing and offers based on order volume.' },
                { q: 'Can I customize bulk orders as per my requirements?', a: 'Yes, we offer custom configurations for laptops, desktops, servers, and networking solutions.' },
                { q: 'Do bulk orders come with warranty?', a: 'Yes, all bulk IT orders are covered with warranty for assurance.' },
                { q: 'How do I place a bulk order online?', a: 'You can fill out our bulk order inquiry form or contact our sales team directly.' },
                { q: 'Do you provide bulk delivery PAN India and overseas?', a: 'Yes, we deliver bulk IT equipment PAN India, UAE, and other Tier-2 & Tier-3 Asian countries.' },
                { q: 'Can bulk buyers request installation support?', a: 'Yes, we provide setup and installation assistance for enterprise bulk orders.' },
                { q: 'Why buy bulk refurbished IT equipment from you?', a: 'We ensure competitive pricing, quality assurance, warranty support, and reliable delivery across regions.' },
              ]}
            />
          </div>
        </section>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all">
            <div className="p-8 text-center">
              {/* Success Icon */}
              <div className="mx-auto flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              {/* Success Message */}
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Bulk Order Request Submitted!
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Thank you for your bulk order request! Our sales team will review your requirements and provide a customized quote within 24-48 hours.
              </p>
              
              {/* Action Button */}
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
