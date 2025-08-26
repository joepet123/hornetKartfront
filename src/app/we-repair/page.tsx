"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import QuickLinksBar from "../../components/QuickLinksBar";
import FaqList from "../../components/FaqList";

export default function WeRepairPage() {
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
        "/repair-requests",
        fd,
        { validateStatus: () => true }
      );
      
      if (res.status === 200 || res.status === 201) {
        // Success - show modal and reset form
        setShowSuccessModal(true);
        form.reset();
      } else {
        setMsg({ type: 'error', text: res.data?.message || 'Failed to submit. Try again.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to submit. Try again.' });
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
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">We Repair ELV & IT Equipment</h1>
          <p className="hk-subheading max-w-2xl mx-auto">Professional diagnostics, genuine parts, and timely service by experts.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <div className="container mx-auto px-4 hk-section-gap">
        <section className="max-w-5xl mx-auto">
          <h2 className="hk-section-title mb-6">Request a <span className="hk-underline">Repair</span></h2>
          <form onSubmit={submit} encType="multipart/form-data" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <input name="name" placeholder="Full name" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
              <input name="email" type="email" placeholder="Email" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
              <input name="phone" placeholder="Phone" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
              <input name="device_type" placeholder="Device type (e.g., CCTV)" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            </div>
            <textarea name="issue_description" placeholder="Issues / Description" className="border-2 border-gray-300 rounded-lg px-3 py-2 w-full h-28 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" required />
            <div className="grid md:grid-cols-2 gap-4">
              <input name="address_line" placeholder="Address line" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
              <input name="city" placeholder="City" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
              <input name="state" placeholder="State" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
              <input name="pincode" placeholder="Pincode" className="border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30" />
            </div>
            <div>
              <label className="text-sm text-gray-600">Attach images (optional)</label>
              <input name="attachments[]" type="file" multiple className="block mt-1" />
            </div>
            
            {/* Terms and Conditions */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="repair-consent"
                  name="consent"
                  required
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-1"
                />
                <label htmlFor="repair-consent" className="text-sm text-gray-700 leading-relaxed">
                  I agree to the{" "}
                  <a href="/terms" className="text-blue-600 hover:text-blue-800 underline">
                    Terms & Conditions
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline">
                    Privacy Policy
                  </a>
                  . I consent to HornetKart processing my repair request and understand that my device information and personal details will be handled securely.
                </label>
              </div>
            </div>

            <button disabled={loading || !consentChecked} className="w-full bg-[var(--primary)] text-white py-3 px-8 rounded-lg hover:bg-[var(--primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
              {loading ? 'Submitting...' : 'Submit Repair Request'}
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
            <h3 className="hk-section-title mb-6 text-center">Why <span className="hk-underline">HornetKart</span>?</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">Expert Technicians</div>
                <div className="text-gray-600">Certified professionals for reliable repair</div>
              </div>
              <div className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">Quality parts & warranty</div>
                <div className="text-gray-600">Reliable components + after-service</div>
              </div>
              <div className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">Fast turnaround</div>
                <div className="text-gray-600">Quick diagnosis and repairs</div>
              </div>
            </div>
          </div>

          {/* FAQs */}
          <div className="mt-12" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
            <h3 className="hk-section-title mb-3 text-center"><span className="hk-underline">FAQs</span></h3>
            <FaqList
              items={[
                { q: 'What types of IT and ELV equipment do you repair?', a: 'We repair laptops, desktops, servers, CCTV cameras, fire alarms, access control systems, PA systems, VoIP phones, and networking devices.' },
                { q: 'How long does a repair usually take?', a: 'Most IT equipment repairs are completed within 2–5 business days, depending on the complexity of the issue.' },
                { q: 'Do you provide on-site repair services?', a: 'Yes, we offer both on-site and off-site repairs across PAN India, UAE, and other Tier-2 & Tier-3 Asian countries.' },
                { q: 'Do repaired devices come with warranty?', a: 'Yes, all repairs include a limited warranty covering replaced parts and service.' },
                { q: 'Can you repair bulk IT equipment for enterprises?', a: 'Absolutely. We specialize in bulk IT repairs for schools, offices, government, and enterprises.' },
                { q: 'Do you use genuine spare parts for repairs?', a: 'Yes, we use certified refurbished or new spare parts depending on your budget and preference.' },
                { q: 'Can you repair old or discontinued IT models?', a: 'Yes, our technicians source rare components to repair legacy laptops, desktops, and ELV equipment.' },
                { q: 'How do I request a repair service?', a: 'You can submit a repair request through our We Repair page or contact our support team directly.' },
                { q: 'What is the cost of IT equipment repair?', a: 'Repair costs depend on the device and issue. We provide free diagnosis and quotes before proceeding.' },
                { q: 'Why choose your IT repair service over local shops?', a: 'We offer certified technicians, warranty coverage, quick turnaround, and support PAN India and across Asia.' },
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
                Repair Request Submitted!
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Thank you for choosing HornetKart! We've received your repair request and our technicians will contact you within 24 hours to discuss the next steps.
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
