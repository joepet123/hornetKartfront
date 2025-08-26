"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import QuickLinksBar from "../../components/QuickLinksBar";
import FaqList from "../../components/FaqList";

export default function SellToUsPage() {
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
        "/sell-requests",
        fd,
        { validateStatus: () => true }
      );
      
      if (res.status === 200 || res.status === 201) {
        // Success - show modal and reset form
        setShowSuccessModal(true);
        form.reset();
      } else {
        setMsg({ type: 'error', text: res.data?.message || 'Failed to submit.' });
      }
    } catch (err: any) { setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to submit.' }); }
    finally { setLoading(false); }
  }
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">Sell Your Devices to HornetKart</h1>
          <p className="hk-subheading max-w-2xl mx-auto">Get instant evaluation, fair pricing, and secure transactions for your ELV & IT equipment.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <div className="container mx-auto px-4 hk-section-gap">
        <section className="max-w-5xl mx-auto">
          <h2 className="hk-section-title mb-6"><span className="hk-underline">Sell</span> to Us</h2>
          <form onSubmit={submit} className="space-y-4" encType="multipart/form-data">
          <div className="grid md:grid-cols-2 gap-4">
            <input name="name" placeholder="Full name" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="email" type="email" placeholder="Email" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="phone" placeholder="Phone" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="device_type" placeholder="Brand / Device type" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input name="model" placeholder="Model (optional)" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
            <input name="device_condition" placeholder="Condition" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <input name="expected_price" type="number" placeholder="Expected price" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
          </div>
          <textarea name="notes" placeholder="Details (brand/model, etc.)" className="border-2 border-gray-300 rounded-lg px-3 py-2 w-full h-28 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
          <div>
            <label className="text-sm text-gray-600">Attach images (optional)</label>
            <input name="attachments[]" type="file" multiple className="block mt-1" />
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="sell-consent"
                name="consent"
                required
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-1"
              />
              <label htmlFor="sell-consent" className="text-sm text-gray-700 leading-relaxed">
                I agree to the{" "}
                <a href="/terms" className="text-blue-600 hover:text-blue-800 underline">
                  Terms & Conditions
                </a>{" "}
                and{" "}
                <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline">
                  Privacy Policy
                </a>
                . I consent to HornetKart evaluating my device(s) and understand that my device information and personal details will be kept confidential during the assessment process.
              </label>
            </div>
          </div>
          <button disabled={loading || !consentChecked} className="w-full bg-[var(--primary)] text-white py-3 px-8 rounded-lg hover:bg-[var(--primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
            {loading ? 'Submitting...' : 'Submit Sell Request'}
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
          <div className="mt-12">
            <h3 className="hk-section-title mb-6">Why <span className="hk-underline">HornetKart</span>?</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              {[ 
                ['Instant evaluation', 'Quick quotes for your devices with transparent criteria.'],
                ['Fair pricing', 'Competitive offers backed by current market data.'],
                ['Secure transactions', 'Verified KYC and secure payouts to your account.'],
              ].map(([h,d]) => (
                <div key={h} className="hk-card hk-hover-3d p-5 text-center">
                  <div className="hk-card-title mb-1">{h}</div>
                  <div className="text-gray-600">{d}</div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="mt-12">
            <h3 className="hk-section-title mb-3"><span className="hk-underline">FAQs</span></h3>
            <FaqList
              items={[
                { q: 'Can I sell my old IT equipment to you?', a: 'Yes, we buy used laptops, desktops, servers, CCTV, networking equipment, and ELV systems.' },
                { q: 'How do I sell my old IT equipment?', a: 'Submit details on our Sell to Us page or contact our team for a free valuation.' },
                { q: 'Do you buy bulk IT equipment from companies?', a: 'Yes, we purchase IT assets in bulk from corporates, schools, and institutions.' },
                { q: 'What types of IT devices do you buy?', a: 'We buy laptops, desktops, servers, storage devices, CCTV cameras, VoIP systems, networking gear, and more.' },
                { q: 'Do you offer instant valuation for old IT equipment?', a: 'Yes, we provide quick quotes based on your device condition and specifications.' },
                { q: 'How do I get paid after selling my IT equipment?', a: 'Payments are processed securely via bank transfer or agreed modes after verification.' },
                { q: 'Do you accept damaged or non-working IT equipment?', a: 'Yes, we purchase non-functional devices for refurbishment or recycling.' },
                { q: 'Do you handle e-waste responsibly?', a: 'Yes, we follow eco-friendly recycling practices for IT and ELV equipment.' },
                { q: 'Can I sell IT equipment from any location?', a: 'Yes, we accept devices PAN India, UAE, and Tier-2 & Tier-3 Asian countries.' },
                { q: 'Why sell old IT equipment to you?', a: 'We offer fair pricing, quick payments, eco-friendly recycling, and easy pickup services.' },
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
                Sell Request Submitted!
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Thank you for choosing to sell to HornetKart! We've received your device information and our evaluation team will contact you within 24 hours with a quote.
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
