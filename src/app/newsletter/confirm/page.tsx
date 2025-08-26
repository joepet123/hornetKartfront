"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "../../../lib/api";
import Link from "next/link";
export const dynamic = 'force-dynamic';

function NewsletterConfirmContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Invalid confirmation link. Please check your email for the correct link.');
      return;
    }
    const confirmSubscription = async () => {
      try {
        const response = await api.get(`/newsletter/confirm?token=${token}`);
        if (response.status === 200) {
          setStatus('success');
          setMessage(response.data.message || 'Email confirmed successfully!');
          setEmail(response.data.email || '');
        } else {
          throw new Error(response.data?.message || 'Confirmation failed');
        }
      } catch (error: any) {
        setStatus('error');
        const errorMessage = error?.response?.data?.message || error?.message || 'Failed to confirm subscription. The link may be invalid or expired.';
        setMessage(errorMessage);
      }
    };
    confirmSubscription();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <img 
            src="/hk-logo.png" 
            alt="HornetKart" 
            className="mx-auto h-16 w-auto"
          />
          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            Newsletter Confirmation
          </h1>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-8">
          {status === 'loading' && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto mb-4"></div>
              <p className="text-gray-600">Confirming your subscription...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                🎉 Subscription Confirmed!
              </h2>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                {message}
                {email && (
                  <>
                    <br />
                    <span className="font-medium text-[var(--primary)]">{email}</span> is now subscribed to our newsletter.
                  </>
                )}
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 mb-2">What's Next?</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• You'll receive our weekly newsletter with the best deals</li>
                  <li>• Get first access to flash sales and exclusive offers</li>
                  <li>• Expert recommendations on refurbished equipment</li>
                  <li>• Use code <strong>WELCOME20</strong> for 20% off your first order!</li>
                </ul>
              </div>

              <div className="space-y-3">
                <Link 
                  href="/products" 
                  className="w-full bg-[var(--primary)] text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium inline-block text-center"
                >
                  Start Shopping
                </Link>
                <Link 
                  href="/" 
                  className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors font-medium inline-block text-center"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Confirmation Failed
              </h2>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                {message}
              </p>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-yellow-900 mb-2">Need Help?</h3>
                <p className="text-sm text-yellow-800">
                  If you continue to have issues, please contact our support team at{' '}
                  <a href="mailto:contact@hornetkart.com" className="underline">
                    contact@hornetkart.com
                  </a>
                </p>
              </div>

              <div className="space-y-3">
                <Link 
                  href="/" 
                  className="w-full bg-[var(--primary)] text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium inline-block text-center"
                >
                  Back to Home
                </Link>
                <button 
                  onClick={() => window.location.reload()} 
                  className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-sm text-gray-500">
          <p>
            Questions? Contact us at{' '}
            <a href="mailto:contact@hornetkart.com" className="text-[var(--primary)] hover:underline">
              contact@hornetkart.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function NewsletterConfirmPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" /></div>}>
      <NewsletterConfirmContent />
    </Suspense>
  );
}
