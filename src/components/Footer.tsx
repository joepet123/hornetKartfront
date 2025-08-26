"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../lib/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setSubscribeStatus({ type: 'error', message: 'Please enter your email address' });
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setSubscribeStatus({ type: 'error', message: 'Please enter a valid email address' });
      return;
    }
    
    setLoading(true);
    setSubscribeStatus(null);
    
    try {
      const response = await api.post('/newsletter/subscribe', { email });
      
      if (response.status === 200) {
        setSubscribeStatus({ 
          type: 'success', 
          message: 'Confirmation email sent! Please check your inbox to complete subscription.' 
        });
        setEmail("");
      } else {
        throw new Error(response.data?.message || 'Subscription failed');
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 
                          error?.message || 
                          'Failed to subscribe. Please try again.';
      setSubscribeStatus({ type: 'error', message: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-gray-950 text-gray-300 mt-16">
      {/* Main grid: Brand, Services, Contact, Newsletter */}
      <div className="container mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <img src="/hk-logo.png" alt="HornetKart" className="h-10 w-auto transform scale-125 md:scale-150 origin-left" />
          </div>
          <p className="text-base leading-6 text-gray-300/90">Refurbished ELV & IT equipment solutions</p>
          <div className="flex items-center gap-4 mt-4">
            <a href="#" aria-label="Facebook" className="hover:opacity-90" title="Facebook">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg"><path d="M22.675 0h-21.35C.595 0 0 .594 0 1.326v21.348C0 23.406.595 24 1.326 24h11.49v-9.294H9.692V11.29h3.124V8.413c0-3.1 1.894-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.796.715-1.796 1.763v2.319h3.59l-.467 3.417h-3.123V24h6.116C23.406 24 24 23.406 24 22.674V1.326C24 .594 23.406 0 22.675 0z"/></svg>
            </a>
            <a href="#" aria-label="Instagram" className="hover:opacity-90" title="Instagram">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#E4405F" xmlns="http://www.w3.org/2000/svg"><path d="M7 2C4.243 2 2 4.243 2 7v10c0 2.757 2.243 5 5 5h10c2.757 0 5-2.243 5-5V7c0-2.757-2.243-5-5-5H7zm10 2a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h10zm-5 3a5 5 0 1 0 .001 10.001A5 5 0 0 0 12 7zm0 2.5a2.5 2.5 0 1 1-.001 5.001A2.5 2.5 0 0 1 12 9.5zm5.25-3.25a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>
            </a>
            <a href="#" aria-label="Twitter" className="hover:opacity-90" title="Twitter">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#1DA1F2" xmlns="http://www.w3.org/2000/svg"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53A4.48 4.48 0 0 0 12 7.48v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn" className="hover:opacity-90" title="LinkedIn">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#0A66C2" xmlns="http://www.w3.org/2000/svg"><path d="M20.447 20.452H17.21v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.447-2.136 2.944v5.662H9.004V9h3.104v1.561h.045c.432-.818 1.49-1.68 3.066-1.68 3.279 0 3.883 2.159 3.883 4.969v6.602zM5.337 7.433a1.805 1.805 0 1 1 0-3.61 1.805 1.805 0 0 1 0 3.61zM6.956 20.452H3.717V9h3.239v11.452z"/></svg>
            </a>
          </div>
        </div>

        {/* Services */}
        <div>
          <h5 className="text-white font-semibold mb-3">Services</h5>
          <ul className="space-y-2 text-base text-gray-400 leading-6">
            <li><Link href="/we-repair" className="hover:text-white">Device Repair</Link></li>
            <li><Link href="/bulk-orders" className="hover:text-white">Bulk Orders</Link></li>
            <li><Link href="/sell-to-us" className="hover:text-white">Sell to Us</Link></li>
            <li><Link href="/products" className="hover:text-white">All Products</Link></li>
            <li><Link href="/categories" className="hover:text-white">Browse Categories</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h5 className="text-white font-semibold mb-3">Contact</h5>
          <ul className="space-y-1.5 text-base leading-6 text-gray-400">
            <li className="text-gray-200 text-base font-medium">HORNET INFOTECH</li>
            <li className="flex items-start gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--primary)] shrink-0"><path d="M12 2C8.14 2 5 5.14 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7Zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5Z"/></svg>
              <span>J-50 Ground Floor, Abul Fazal Enclave, Okhla, New Delhi 110025</span>
            </li>
            
            <li className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--primary)] shrink-0"><path d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V21c0 .55-.45 1-1 1C10.4 22 2 13.6 2 3c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.24.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2Z"/></svg>
              <a href="tel:+918920700133" className="hover:text-white">+91 8920700133</a>
            </li>
            <li className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--primary)] shrink-0"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"/></svg>
              <a href="mailto:hornet.india@gmail.com" className="hover:text-white">hornet.india@gmail.com</a>
            </li>
            <li className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--primary)] shrink-0"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"/></svg>
              <a href="mailto:contact@hornetkart.com" className="hover:text-white">contact@hornetkart.com</a>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h5 className="text-white font-semibold mb-3">Newsletter</h5>
          <p className="text-base opacity-80 mb-3">Stay updated with our latest deals and arrivals.</p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input 
              type="email" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 rounded-md bg-white/10 text-gray-100 placeholder:text-gray-400 text-base w-full focus:outline-none focus:ring-2 focus:ring-white/20" 
            />
            <button 
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-md text-white bg-gradient-to-r from-[var(--secondary)] to-[var(--primary)] hover:brightness-95 disabled:opacity-50"
            >
              {loading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          {subscribeStatus && (
            <div className={`mt-2 text-sm ${subscribeStatus.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
              {subscribeStatus.message}
            </div>
          )}
          <p className="mt-2 text-sm opacity-70">By subscribing, you agree to receive emails from HornetKart. See our <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.</p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-4 grid md:grid-cols-3 items-center gap-3 text-xs text-gray-400">
          {/* Left: Copyright */}
          <div className="text-left">© {new Date().getFullYear()} HornetKart. All rights reserved.</div>

          {/* Center: GST/PAN */}
          <div className="text-center text-sm text-gray-300 font-medium">GST: 07AAOFH3045E1ZI · PAN: AAOFH3045E</div>

          {/* Right: Legal links */}
          <div className="flex items-center gap-4 justify-end text-right">
            <Link href="/legal/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/legal/terms" className="hover:text-white">Terms of Service</Link>
            <Link href="/legal/refund" className="hover:text-white">Refund Policy</Link>
            <Link href="/legal/disclaimer" className="hover:text-white">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
