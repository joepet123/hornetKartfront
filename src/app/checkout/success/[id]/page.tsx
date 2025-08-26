"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "../../../../lib/api";

// Minimal type mirrors what we save in localStorage from checkout
type OrderSummary = {
  orderId: number;
  createdAt: string;
  items: Array<{ id: number | string; name: string; price: number; qty: number; image?: string }>;
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number };
  contact: { firstName: string; lastName: string; email: string; phone: string };
  address: { line1: string; line2?: string; city: string; state: string; country: string; pincode: string };
  paymentMethod: "cod" | "upi" | "razorpay";
};

export default function OrderSuccessPage() {
  const params = useParams<{ id: string }>();
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiFallbackError, setApiFallbackError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("hk_last_order_summary");
      if (raw) {
        const parsed = JSON.parse(raw) as OrderSummary;
        if (parsed && String(parsed.orderId) === String(params.id)) {
          setSummary(parsed);
          return; // found in localStorage
        }
      }
    } catch {}

    // If not found in localStorage, try fetching via API for logged-in users
    (async () => {
      setLoading(true);
      setApiFallbackError(null);
      try {
        const res = await api.get(`/orders/${params.id}`);
        const o = res.data?.data || res.data;
        if (o && o.id) {
          // Normalize to OrderSummary-like structure as much as possible
          const items = Array.isArray(o.items)
            ? o.items.map((it: any) => ({
                id: it.product_id ?? it.id ?? Math.random(),
                name: it.product_name ?? it.name ?? "Item",
                price: Number(it.unit_price ?? it.price ?? 0) || 0,
                qty: Number(it.quantity ?? it.qty ?? 1) || 1,
                image: it.image ?? undefined,
              }))
            : [];
          const totals = {
            subtotal: Number(o.subtotal ?? 0) || 0,
            discount: Number(o.discount_total ?? 0) || 0,
            shipping: Number(o.shipping_total ?? 0) || 0,
            tax: Number(o.tax_total ?? 0) || 0,
            total: Number(o.grand_total ?? (Number(o.subtotal ?? 0) - Number(o.discount_total ?? 0) + Number(o.shipping_total ?? 0))) || 0,
          };
          const contact = {
            firstName: o.customer_first_name ?? "",
            lastName: o.customer_last_name ?? "",
            email: o.email ?? "",
            phone: o.phone ?? "",
          };
          const address = {
            line1: o.address_line1 ?? "",
            line2: o.address_line2 ?? "",
            city: o.city ?? "",
            state: o.state ?? "",
            country: o.country ?? "",
            pincode: o.pincode ?? "",
          };
          const paymentMethod = (o.payment_method ?? o.payment_provider ?? "cod").toLowerCase();
          setSummary({
            orderId: Number(o.id),
            createdAt: o.created_at ?? new Date().toISOString(),
            items,
            totals,
            contact,
            address,
            paymentMethod: ["cod","upi","razorpay"].includes(paymentMethod) ? paymentMethod : "cod",
          });
        }
      } catch (e: any) {
        // Likely 401 when not logged in; keep guest-friendly message
        setApiFallbackError(e?.response?.data?.message || null);
      } finally {
        setLoading(false);
      }
    })();
  }, [params.id]);

  const title = useMemo(() => `Order #${params.id}`, [params.id]);

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Beautiful Success Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
        <p className="text-lg text-gray-600 mb-2">Thank you for your order. We've received it and will process it shortly.</p>
        <div className="inline-flex items-center px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
          <span className="text-sm font-medium text-blue-800">Order #{params.id}</span>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          {summary?.paymentMethod === 'cod' 
            ? 'You will pay cash on delivery. Our representative will contact you for final confirmation.'
            : 'Our representative will contact you for final confirmation and shipping details.'
          }
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="bg-white border rounded-lg p-4">
            <h2 className="font-semibold mb-3">{title}</h2>
            {!summary ? (
              <div className="text-sm text-gray-600">
                We couldn't load the order summary from this device.
                {loading ? (
                  <div className="mt-2 text-gray-500">Loading order details...</div>
                ) : (
                  <>
                    <div className="mt-2">If you checked out as a guest, please keep your email confirmation. If you have an account, please log in to view your orders.</div>
                    {apiFallbackError && (
                      <div className="mt-2 text-red-600">{apiFallbackError}</div>
                    )}
                    <button
                      className="mt-3 px-3 py-1.5 rounded border text-sm"
                      onClick={() => {
                        try {
                          const raw = localStorage.getItem('hk_last_order_summary');
                          if (raw) {
                            const parsed = JSON.parse(raw) as OrderSummary;
                            if (parsed && String(parsed.orderId) === String(params.id)) {
                              setSummary(parsed);
                            }
                          }
                        } catch {}
                      }}
                    >
                      Retry loading from this device
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 border rounded p-3">
                    <div className="font-medium mb-1">Contact</div>
                    <div className="text-sm text-gray-700">
                      {summary.contact.firstName} {summary.contact.lastName}
                      <br />{summary.contact.email}
                      <br />{summary.contact.phone}
                    </div>
                  </div>
                  <div className="bg-gray-50 border rounded p-3">
                    <div className="font-medium mb-1">Shipping Address</div>
                    <div className="text-sm text-gray-700 whitespace-pre-line">
                      {summary.address.line1}{summary.address.line2 ? `, ${summary.address.line2}` : ""}\n{summary.address.city}, {summary.address.state}, {summary.address.country} - {summary.address.pincode}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 border rounded p-3">
                  <div className="font-medium mb-2">Items</div>
                  <div className="space-y-2 text-sm">
                    {summary.items.map((it) => (
                      <div key={String(it.id)} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {it.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={it.image} alt={it.name} className="w-12 h-12 rounded object-cover border" />
                          ) : (
                            <div className="w-12 h-12 rounded border bg-gray-100" />
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-gray-800">{it.name}</div>
                            <div className="text-xs text-gray-500">Qty: {it.qty}</div>
                          </div>
                        </div>
                        <span className="shrink-0">₹{(it.price * it.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Link href="/" className="px-4 py-2 rounded-md bg-[var(--primary)] text-white">Continue shopping</Link>
            <Link href="/account/orders" className="px-4 py-2 rounded-md border">View my orders</Link>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4 h-fit md:sticky md:top-4">
          <h2 className="font-semibold mb-3">Order Summary</h2>
          {summary ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{summary.totals.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-₹{summary.totals.discount.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{summary.totals.shipping ? `₹${summary.totals.shipping.toFixed(2)}` : 'Free'}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>Free</span></div>
              <div className="flex justify-between font-semibold text-lg pt-2 border-t"><span>Total</span><span>₹{summary.totals.total.toFixed(2)}</span></div>
              <div className="pt-2 text-xs text-gray-500">Payment: {summary.paymentMethod.toUpperCase()}</div>
            </div>
          ) : (
            <div className="text-sm text-gray-600">Summary unavailable on this device.</div>
          )}
        </div>
      </div>
    </div>
  );
}
