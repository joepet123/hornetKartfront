"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { CartItem, CouponState, getCart, getCoupon, totals, clearCart, setCoupon, clearCoupon } from "../../lib/cart";

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCouponState] = useState<CouponState | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState<string>("India");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi" | "razorpay">("cod");
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [shippingPartner, setShippingPartner] = useState<"bluedart" | "delhivery" | "dtdc">("bluedart");
  const [taxRate, setTaxRate] = useState<number>(0.18); // default 18%
  const [taxEnabled, setTaxEnabled] = useState<boolean>(true);
  const [shippingEnabled, setShippingEnabled] = useState<boolean>(true);
  const [shippingStandardFee, setShippingStandardFee] = useState<number>(0);
  const [shippingExpressFee, setShippingExpressFee] = useState<number>(99);
  const [codEnabled, setCodEnabled] = useState<boolean>(true);
  const [codIndiaOnly, setCodIndiaOnly] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    const raw = getCart();
    const sanitized = raw.map((x) => ({
      ...x,
      price: Number((x as any).price ?? 0) || 0,
      qty: Math.max(1, Number(x.qty) || 1),
    }));
    setItems(sanitized);
    const c = getCoupon();
    if (c) setCouponState(c);

    // Try to prefill email from localStorage if available
    const storedEmail = typeof window !== "undefined" ? localStorage.getItem("user_email") : null;
    if (storedEmail) setEmail(storedEmail);
    const storedFirstName = typeof window !== "undefined" ? localStorage.getItem("user_first_name") : null;
    if (storedFirstName) setFirstName(storedFirstName);
    const storedLastName = typeof window !== "undefined" ? localStorage.getItem("user_last_name") : null;
    if (storedLastName) setLastName(storedLastName);
  }, []);

  // Fetch public storefront settings
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.get("/settings/public");
        const s = res.data?.data || res.data || {};
        if (s.tax_enabled !== undefined) setTaxEnabled(String(s.tax_enabled) === "1" || s.tax_enabled === true);
        if (s.tax_rate !== undefined) {
          const v = Number(s.tax_rate);
          if (!Number.isNaN(v)) setTaxRate(v);
        }
        if (s.shipping_enabled !== undefined) setShippingEnabled(String(s.shipping_enabled) === "1" || s.shipping_enabled === true);
        if (s.shipping_standard_fee !== undefined) {
          const v = Number(s.shipping_standard_fee);
          if (!Number.isNaN(v)) setShippingStandardFee(v);
        }
        if (s.shipping_express_fee !== undefined) {
          const v = Number(s.shipping_express_fee);
          if (!Number.isNaN(v)) setShippingExpressFee(v);
        }
        if (s.cod_enabled !== undefined) setCodEnabled(String(s.cod_enabled) === "1" || s.cod_enabled === true);
        if (s.cod_india_only !== undefined) setCodIndiaOnly(String(s.cod_india_only) === "1" || s.cod_india_only === true);
      } catch (e) {
        // fallback to defaults silently
      }
    }
    loadSettings();
  }, []);

  const t = useMemo(() => totals(items, coupon), [items, coupon]);

  // Derive total cart weight in KG. Supports optional item.weightKg or item.weight fields; defaults to 0 if absent.
  const cartWeightKg = useMemo(() => {
    return items.reduce((sum, it) => {
      const w = Number((it as any).weightKg ?? (it as any).weight ?? 0) || 0;
      const q = Math.max(1, Number(it.qty) || 1);
      return sum + w * q;
    }, 0);
  }, [items]);

  // Check if any items have missing weight or total weight per item >10kg
  const hasWeightIssues = useMemo(() => {
    return items.some(item => {
      const weight = Number((item as any).weightKg ?? (item as any).weight ?? 0) || 0;
      const qty = Math.max(1, Number(item.qty) || 1);
      const totalItemWeight = weight * qty;
      return weight === 0 || totalItemWeight > 10; // Missing weight or total item weight >10kg
    });
  }, [items]);

  // Compute excess KG above the free threshold (2.6 kg)
  const excessKg = useMemo(() => {
    const over = cartWeightKg - 2.6;
    return over > 0 ? over : 0;
  }, [cartWeightKg]);

  // Business rules for free shipping (only for Standard method):
  // 1) Legacy rule (strict): total > 1000 INR AND total weight < 2.6 KG
  // 2) Percentage cap (cost cap for Standard, not free): Standard shipping charge is capped at 8% of order total
  const isShippingFree = useMemo(() => {
    if (!shippingEnabled) return true; // if shipping is globally disabled, treat as free
    const legacyFree = t.total > 1000 && cartWeightKg < 2.6;
    // Free shipping applies ONLY when Standard is selected and legacy rule satisfied
    return (shippingMethod === 'standard') && legacyFree;
  }, [t.total, cartWeightKg, shippingEnabled, shippingMethod]);

  // Partner/method based per-kg rates when free-shipping doesn't apply
  const perKgRate = useMemo(() => {
    const partnerRates = {
      bluedart: { standard: 60, express: 120 },
      delhivery: { standard: 55, express: 110 },
      dtdc: { standard: 50, express: 100 },
    } as const;
    return partnerRates[shippingPartner][shippingMethod];
  }, [shippingPartner, shippingMethod]);

  const shippingAmount = useMemo(() => {
    if (!shippingEnabled) return 0;
    if (isShippingFree) return 0;
    // charge only for the excess weight above 2.6 kg
    const variable = Math.max(0, excessKg) * perKgRate;
    if (shippingMethod === 'standard') {
      // cap at 8% of order total
      const cap = 0.08 * t.total;
      return Math.min(variable, cap);
    }
    // express: no cap
    return variable;
  }, [isShippingFree, shippingEnabled, excessKg, perKgRate, shippingMethod, t.total]);

  // Tax is free per business rule
  useEffect(() => {
    setTaxEnabled(false);
    setTaxRate(0);
  }, []);
  const taxAmount = useMemo(() => 0, []);
  const grandTotal = useMemo(() => {
    return Math.max(0, t.total + shippingAmount + taxAmount);
  }, [t.total, shippingAmount, taxAmount]);

  const indiaStates = [
    "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"
  ];

  const codAllowed = useMemo(() => {
    if (!codEnabled) return false;
    if (codIndiaOnly && country !== "India") return false;
    return true;
  }, [codEnabled, codIndiaOnly, country]);

  // Ensure payment method respects COD restrictions
  useEffect(() => {
    if (paymentMethod === "cod" && !codAllowed) {
      setPaymentMethod("razorpay");
    }
  }, [codAllowed, paymentMethod]);

  async function placeOrder() {
    setError(null);
    setStatus(null);

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!firstName || !lastName || !email || !phone || !line1 || !city || !state || !pincode) {
      setError("Please fill all required fields (first name, last name, email, phone, address).");
      return;
    }

    setLoading(true);
    try {
      // 1) Check stock
      await api.post("/orders/check-stock", {
        items: items.map((it) => ({ product_id: it.id, quantity: it.qty })),
      });

      // 1.5) Re-validate coupon to avoid stale discounts
      let currentCoupon: CouponState | null = coupon;
      if (coupon?.code) {
        try {
          const res = await api.post("/coupons/validate", {
            code: coupon.code,
            order_amount: t.subtotal,
          });
          const c = res.data?.coupon || res.data?.data?.coupon || res.data;
          const updated: CouponState = {
            code: c.code || coupon.code,
            valid: true,
            discountAmount: c.discount_type === "fixed" ? Number(c.discount_value) : undefined,
            discountPercent: c.discount_type === "percentage" ? Number(c.discount_value) : undefined,
            message: "Coupon applied",
          };
          setCoupon(updated);
          setCouponState(updated);
          currentCoupon = updated;
        } catch (e: any) {
          // Clear invalid coupon and stop so user can review totals
          try { clearCoupon(); } catch {}
          setCouponState(null);
          throw new Error(e?.response?.data?.message || "Coupon is no longer valid. It has been removed from your order.");
        }
      }

      // Totals based on possibly updated coupon
      const tForOrder = totals(items, currentCoupon);
      const grandTotalForOrder = Math.max(0, tForOrder.total + shippingAmount + taxAmount);

      // Persist some user info for convenience
      try {
        localStorage.setItem("user_email", email);
        localStorage.setItem("user_first_name", firstName);
        localStorage.setItem("user_last_name", lastName);
      } catch {}

      // 2) Create order
      const orderRes = await api.post("/orders", {
        email,
        note: `${note || ""}\n\nCustomer: ${firstName} ${lastName}\nPhone: ${phone}\nAddress: ${line1}${line2 ? ", " + line2 : ""}, ${city}, ${state}, ${country} - ${pincode}\nTotal Weight (kg): ${cartWeightKg.toFixed(2)}\nShipping: ${shippingMethod} via ${shippingPartner}`.trim(),
        subtotal: tForOrder.subtotal,
        discount_total: tForOrder.discount,
        shipping_total: shippingAmount,
        tax_total: taxAmount,
        grand_total: grandTotalForOrder,
        currency: "INR",
        items: items.map((it) => ({
          product_id: it.id,
          quantity: it.qty,
          unit_price: it.price,
        })),
      });

      const createdOrder = orderRes.data?.data || orderRes.data;
      const newOrderId = Number(createdOrder?.id);
      setOrderId(newOrderId);

      setStatus("Order created. Creating payment...");

      // 3) Create payment record depending on method
      let provider: "cod" | "razorpay" = "cod";
      let transaction_id: string | undefined = undefined;

      if (paymentMethod === "cod") {
        provider = "cod";
      } else if (paymentMethod === "upi") {
        // Model UPI as Razorpay placeholder on backend
        provider = "razorpay";
        transaction_id = "UPI_PENDING"; // placeholder, to be updated after actual payment
      } else if (paymentMethod === "razorpay") {
        provider = "razorpay";
        transaction_id = "RAZORPAY_ORDER_PENDING"; // placeholder, to be replaced with real rzp_order_id
      }

      const payRes = await api.post("/payments", {
        order_id: newOrderId,
        provider,
        amount: grandTotalForOrder,
        transaction_id,
      });

      const createdPayment = payRes.data?.data || payRes.data;
      setPaymentId(Number(createdPayment?.id));

      // Save lightweight order summary locally for guest-accessible success page
      try {
        const summary = {
          orderId: newOrderId,
          createdAt: new Date().toISOString(),
          items,
          totals: { subtotal: tForOrder.subtotal, discount: tForOrder.discount, shipping: shippingAmount, tax: taxAmount, total: grandTotalForOrder },
          contact: { firstName, lastName, email, phone },
          address: { line1, line2, city, state, country, pincode },
          paymentMethod,
        };
        localStorage.setItem('hk_last_order_summary', JSON.stringify(summary));
      } catch {}

      // Show success modal first
      setShowSuccessModal(true);
      
      if (paymentMethod === "cod") {
        setStatus("Order placed with Cash on Delivery. You will pay at delivery.");
      } else if (paymentMethod === "upi") {
        setStatus("UPI payment initiated. Please complete the payment using the displayed UPI instructions.");
      } else {
        setStatus("Razorpay payment initiated (placeholder). In production, a checkout will open.");
      }

      // Clear cart after successful order + payment creation for all methods
      try { clearCart(); } catch {}
      setItems([]);
      setCouponState(null);

      // Redirect to success page after 3 seconds
      setTimeout(() => {
        try {
          if (newOrderId) router.push(`/checkout/success/${newOrderId}`);
        } catch {}
      }, 3000);

      // Optionally, could clear cart now; keeping it until payment finalization might be better.
    } catch (err: any) {
      let msg = err?.response?.data?.message || err?.message || "Checkout failed";
      
      // Convert technical stock errors to user-friendly messages
      if (msg.includes("Insufficient stock") || msg.includes("Available:") || msg.includes("Requested:")) {
        const productMatch = msg.match(/product '([^']+)'/);
        const productName = productMatch ? productMatch[1] : "selected item";
        msg = `Sorry, ${productName} is currently out of stock. Please remove it from your cart or reduce the quantity.`;
      }
      
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function nextStep() {
    setError(null);
    // Basic guard for step 1 required fields before proceeding
    if (step === 1) {
      if (!firstName || !lastName || !email || !phone || !line1 || !city || !state || !pincode) {
        setError("Please fill all required fields (first name, last name, email, phone, address). ");
        return;
      }
    }
    setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s));
  }

  function prevStep() {
    setError(null);
    setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s));
  }

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 text-center animate-pulse">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
            <p className="text-gray-600 mb-4">
              Thank you for your order. We've received it and will process it shortly.
            </p>
            <div className="inline-flex items-center px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg mb-4">
              <span className="text-sm font-medium text-blue-800">Order #{orderId}</span>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              {paymentMethod === 'cod' 
                ? 'You will pay cash on delivery. Our representative will contact you for final confirmation.'
                : 'Our representative will contact you for final confirmation and shipping details.'
              }
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span>Redirecting to order details...</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Stepper */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center justify-center gap-6 text-sm">
          {[1,2,3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold ${step === i ? 'bg-[#ef4444]' : (step > i ? 'bg-green-600' : 'bg-gray-300')}`}>{i}</div>
              <div className={`${step === i ? 'text-gray-900' : 'text-gray-500'}`}>
                {i === 1 && <div className="font-medium">Information</div>}
                {i === 2 && <div className="font-medium">Payment</div>}
                {i === 3 && <div className="font-medium">Review</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {!items.length ? (
        <div className="bg-white border rounded-lg p-8 text-center">
          <p className="mb-4">Your cart is empty.</p>
          <Link href="/" className="inline-block bg-[var(--primary)] text-white px-4 py-2 rounded-md">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-8 space-y-6">
            {step === 1 && (
              <div className="bg-white border rounded-lg p-5">
                <h2 className="text-xl font-semibold mb-1">Contact Information</h2>
                <p className="text-sm text-gray-600 mb-4">We'll use this to send you order updates</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">First name</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Last name</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Address line 1</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="Address line 1" value={line1} onChange={(e) => setLine1(e.target.value)} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Address line 2 (optional)</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="Address line 2 (optional)" value={line2} onChange={(e) => setLine2(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">City</label>
                    <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                  {country === "India" ? (
                    <div>
                      <label className="block text-sm font-medium mb-1">State</label>
                      <select className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" value={state} onChange={(e) => setState(e.target.value)}>
                        <option value="">Select State</option>
                        {indiaStates.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium mb-1">State/Region</label>
                      <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="State/Region" value={state} onChange={(e) => setState(e.target.value)} />
                    </div>
                  )}
                  <div className="md:col-span-2 grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Country</label>
                      <select className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" value={country} onChange={(e) => setCountry(e.target.value)}>
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Australia">Australia</option>
                        <option value="Canada">Canada</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">{country === "India" ? "PIN code" : "Postal code"}</label>
                      <input className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder={country === "India" ? "PIN code" : "Postal code"} value={pincode} onChange={(e) => setPincode(e.target.value)} />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Order note (optional)</label>
                    <textarea className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30" placeholder="Order note (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>
                </div>

                <div className="mt-4 flex justify-between">
                  <button onClick={prevStep} disabled className="px-4 py-2 rounded-md border text-gray-500 cursor-not-allowed">Back</button>
                  <button onClick={nextStep} className="px-5 py-2 rounded-md bg-[var(--primary)] text-white">Continue</button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white border rounded-lg p-5">
                <h2 className="text-xl font-semibold mb-1">Payment Method</h2>
                <p className="text-sm text-gray-600 mb-4">Choose how you'd like to pay for your order</p>
                <div className="space-y-2">
                  {codAllowed && (
                    <label className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                      />
                      <span>Cash on Delivery (COD)</span>
                    </label>
                  )}
                  <label className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "upi"}
                      onChange={() => setPaymentMethod("upi")}
                    />
                    <span>UPI (Placeholder via Razorpay)</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "razorpay"}
                      onChange={() => setPaymentMethod("razorpay")}
                    />
                    <span>Razorpay (Placeholder)</span>
                  </label>

                  {paymentMethod === "upi" && (
                    <div className="mt-3 text-sm text-gray-700 bg-gray-50 border rounded p-3">
                      <p className="font-medium">UPI Instructions (Demo)</p>
                      <p>Scan the QR with any UPI app and complete the payment. This is a placeholder; in production we will open the Razorpay Checkout with UPI method.</p>
                    </div>
                  )}
                  {paymentMethod === "razorpay" && (
                    <div className="mt-3 text-sm text-gray-700 bg-gray-50 border rounded p-3">
                      <p className="font-medium">Razorpay Placeholder</p>
                      <p>On production, a Razorpay checkout will appear. For now we record an initiated payment.</p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {codAllowed && (<span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">COD</span>)}
                    <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">UPI</span>
                    <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">Visa</span>
                    <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">Mastercard</span>
                    <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">Razorpay</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-between">
                  <button onClick={prevStep} className="px-4 py-2 rounded-md border">Back</button>
                  <button onClick={nextStep} className="px-5 py-2 rounded-md bg-[var(--primary)] text-white">Continue</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white border rounded-lg p-5">
                <h2 className="text-xl font-semibold mb-2">Review Your Order</h2>
                <p className="text-sm text-gray-600 mb-4">Please review your information before placing your order</p>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded border">
                    <div className="font-medium mb-1">Shipping Address</div>
                    <div className="text-sm text-gray-700 whitespace-pre-line">
                      {firstName} {lastName}\n{line1}{line2 ? `, ${line2}` : ''}\n{city}, {state}, {country} - {pincode}\nPhone: {phone}\nEmail: {email}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded border">
                    <div className="font-medium mb-1">Payment Method</div>
                    <div className="text-sm text-gray-700">
                      {paymentMethod === 'cod' && 'Cash on Delivery'}
                      {paymentMethod === 'upi' && 'UPI (to be completed)'}
                      {paymentMethod === 'razorpay' && 'Razorpay (to be completed)'}
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <button onClick={prevStep} className="px-4 py-2 rounded-md border">Back</button>
                  </div>
                </div>
                {status && <div className="mt-3 text-sm text-green-700">{status}</div>}
                {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
              </div>
            )}
          </div>

          <aside className="md:col-span-4 space-y-4 md:sticky md:top-4">
            <div className="bg-white border rounded-lg p-4 h-fit">
              <h2 className="text-xl font-semibold mb-3">Order Summary</h2>
              <div className="space-y-3 text-sm">
                {items.map((it) => (
                  <div key={String(it.id)} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={it.image} alt={it.name} className="w-14 h-14 rounded object-cover border" />
                      ) : (
                        <div className="w-14 h-14 rounded border bg-gray-100" />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-gray-900 text-sm font-medium">{it.name}</div>
                        <div className="text-xs text-gray-500">Qty: {it.qty}</div>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold">₹{(it.price * it.qty).toFixed(2)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t space-y-1 text-[15px]">
                  <div className="flex justify-between"><span className="font-medium">Subtotal</span><span className="font-semibold">₹{t.subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="font-medium">Discount</span><span className="font-semibold text-green-700">-₹{t.discount.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="font-medium">Shipping</span><span className="font-semibold">{hasWeightIssues ? 'TBD*' : (shippingAmount ? `₹${shippingAmount.toFixed(2)}` : 'Free')}</span></div>
                  {hasWeightIssues && (
                    <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2 mt-1">
                      <strong>*Shipping charges to be determined:</strong> Some items have missing weight data or weigh over 10kg. Our representative will contact you with final shipping costs before dispatch.
                    </div>
                  )}
                  <div className="flex justify-between"><span className="font-medium">Weight</span><span className="font-semibold">{cartWeightKg.toFixed(2)} kg</span></div>
                  <div className="flex justify-between"><span className="font-medium">Tax</span><span className="font-semibold">Free</span></div>
                  <div className="flex justify-between text-lg pt-2 border-t"><span className="font-semibold">Total</span><span className="font-bold">₹{grandTotal.toFixed(2)}</span></div>
                </div>
              </div>
            </div>

            {shippingEnabled && (
              <div className="bg-white border rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-2">Shipping Method</h3>
                <div className="space-y-3 text-sm">
                  <label className={`flex items-start gap-3 cursor-pointer ${shippingMethod !== "standard" ? 'opacity-70' : ''}`}>
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                    />
                    <div>
                      <div className="font-medium">Standard Delivery — {shippingMethod === 'standard' ? (isShippingFree ? 'Free' : `₹${Math.max(0, shippingAmount).toFixed(0)}`) : '—'}</div>
                      <div className="text-gray-600">3–6 business days</div>
                    </div>
                  </label>
                  <label className={`flex items-start gap-3 cursor-pointer ${shippingMethod !== "express" ? 'opacity-70' : ''}`}>
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === "express"}
                      onChange={() => setShippingMethod("express")}
                    />
                    <div>
                      <div className="font-medium">Express Delivery — {shippingMethod === 'express' ? (isShippingFree ? 'Free' : `₹${Math.max(0, shippingAmount).toFixed(0)}`) : '—'}</div>
                      <div className="text-gray-600">1–3 business days</div>
                    </div>
                  </label>
                </div>
                <div className="mt-3">
                  <label className="block text-sm font-medium mb-1">Shipping Partner</label>
                  <select
                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                    value={shippingPartner}
                    onChange={(e) => setShippingPartner(e.target.value as any)}
                  >
                    <option value="bluedart">Blue Dart</option>
                    <option value="delhivery">Delhivery</option>
                    <option value="dtdc">DTDC</option>
                  </select>
                  {!isShippingFree && (
                    <div className="text-xs text-gray-600 mt-1">Rate: ₹{perKgRate}/kg • Excess weight: {excessKg.toFixed(2)} kg</div>
                  )}
                  <div className="mt-3 text-xs text-gray-600">
                    <span className="font-medium">Note:</span> Express delivery is always chargeable even if Standard is free. For exceptions, please call us or chat online.
                  </div>
                  {hasWeightIssues && (
                    <div className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                      <strong>Weight Notice:</strong> Some items have missing weight data or exceed 10kg. Final shipping charges will be confirmed by our team before dispatch.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-white border rounded-lg p-4">
              <button
                className="w-full bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60"
                disabled={loading}
                onClick={step < 3 ? nextStep : placeOrder}
              >
                {step < 3 ? (loading ? 'Please wait...' : 'Continue') : (loading ? 'Placing order...' : 'Place Order')}
              </button>

              {status && <div className="mt-3 text-sm text-green-700">{status}</div>}
              {error && <div className="mt-3 text-sm text-red-600">{error}</div>}

              {orderId && (
                <div className="mt-3 text-xs text-gray-600">
                  <div>Order ID: {orderId}</div>
                  {paymentId && <div>Payment ID: {paymentId}</div>}
                  <div className="mt-2">
                    <Link href={`/checkout/success/${orderId}`} className="text-[var(--primary)] underline">View order details</Link>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
