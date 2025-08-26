"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import QuickLinksBar from "../../components/QuickLinksBar";
import FaqList from "../../components/FaqList";

export default function ContactPage(){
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
        "/contact-requests",
        fd,
        { validateStatus: () => true }
      );
      
      if (res.status === 200 || res.status === 201) {
        // Success - show modal and reset form
        setShowSuccessModal(true);
        form.reset();
      } else {
        setMsg({ type: 'error', text: res.data?.message || 'Failed to send message.' });
      }
      
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to send message.' });
    } finally { 
      setLoading(false); 
    }
  }

  return (
    <div>
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">Get in Touch</h1>
          <p className="hk-subheading max-w-2xl mx-auto opacity-95">We’re here to help with your refurbished ELV & IT needs.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 tracking-tight"><span className="hk-underline">Contact</span> Us</h1>
            <p className="text-gray-600 px-4">Get in touch with our team for any inquiries about our refurbished equipment.</p>
          </div>
          <form onSubmit={submit} className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                  placeholder="Enter your email"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                  placeholder="Enter your phone number"
                />
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                  placeholder="Enter your subject"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label htmlFor="inquiry_type" className="block text-sm font-medium text-gray-700 mb-2">
                  Inquiry Type
                </label>
                <select
                  id="inquiry_type"
                  name="inquiry_type"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Order Support">Order Support</option>
                  <option value="Repairs">Repairs</option>
                  <option value="Bulk Orders">Bulk Orders</option>
                  <option value="Sell to Us">Sell to Us</option>
                </select>
              </div>
              <div>
                <label htmlFor="attachments" className="block text-sm font-medium text-gray-700 mb-2">
                  Attachments
                </label>
                <input
                  type="file"
                  id="attachments"
                  name="attachments[]"
                  multiple
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                />
              </div>
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={6}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent text-center md:text-left"
                placeholder="Please describe your inquiry in detail..."
              />
            </div>
            {/* Terms and Conditions */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  required
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-1"
                />
                <label htmlFor="consent" className="text-sm text-gray-700 leading-relaxed">
                  I agree to the{" "}
                  <a href="/terms" className="text-blue-600 hover:text-blue-800 underline">
                    Terms & Conditions
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline">
                    Privacy Policy
                  </a>
                  . I consent to HornetKart contacting me regarding my inquiry and understand that my personal information will be handled in accordance with our privacy policy.
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={!consentChecked || loading}
              className="w-full bg-[var(--primary)] text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-center"
            >
              {loading ? 'Sending...' : 'Send Message'}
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

          <div className="mt-12">
            <h3 className="text-2xl md:text-3xl font-semibold mb-3 text-center"><span className="hk-underline">FAQs</span></h3>
            <FaqList
              items={[
                { q: 'How can I contact your customer support team?', a: 'You can reach us via our Contact Us page, email, or customer support hotline.' },
                { q: 'Do you offer live chat support?', a: 'Yes, we provide live chat support on our website for quick queries.' },
                { q: 'Can I get technical assistance through contact support?', a: 'Yes, our support team helps with troubleshooting, installation, and repair requests.' },
                { q: 'Do you have separate support for bulk buyers?', a: 'Yes, we provide dedicated account managers for bulk buyers and resellers.' },
                { q: 'What is your response time for customer queries?', a: 'We typically respond to queries within 24 hours on business days.' },
                { q: 'Can I request a repair or bulk order from the contact page?', a: 'Yes, our Contact Us page allows you to request quotes for repairs, sales, and bulk orders.' },
                { q: 'Do you provide phone support PAN India and abroad?', a: 'Yes, our support team assists customers PAN India, UAE, and other Asian regions.' },
                { q: 'Can I track my order through customer support?', a: 'Yes, you can request real-time order tracking updates via our support team.' },
                { q: 'Do you have physical offices or only online operations?', a: 'We primarily operate online but also provide pickup/drop-off facilities in select locations.' },
                { q: 'Why choose your support services?', a: 'Because we prioritize quick responses, technical expertise, and reliable after-sales support.' },
              ]}
            />
          </div>
        </div>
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
                Message Sent Successfully!
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Thank you for contacting HornetKart! We've received your message and our team will get back to you within 24-48 hours.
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
