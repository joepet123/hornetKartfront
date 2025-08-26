"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import {
  CartItem,
  CouponState,
  addItem,
  clearCart,
  clearCoupon,
  getCart,
  getCoupon,
  removeItem,
  setCart,
  setCoupon,
  totals,
  updateQty,
} from "../../lib/cart";
import Link from "next/link";

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [code, setCode] = useState("");
  const [coupon, setCouponState] = useState<CouponState | null>(null);
  const [loadingCoupon, setLoadingCoupon] = useState(false);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [stockMap, setStockMap] = useState<Record<string | number, {
    available: boolean;
    available_stock: number;
    requested: number;
    product_name?: string;
  }>>({});

  function normalizeUrl(u?: string | null): string | undefined {
    if (!u) return undefined;
    if (/^https?:\/\//i.test(u)) return u;
    const base = (api.defaults.baseURL || '').replace(/\/$/, '');
    const path = String(u).replace(/^\/+/, '');
    return `${base}/${path}`;
  }

  useEffect(() => {
    // Load and sanitize cart entries from localStorage (handle legacy data)
    const raw = getCart();
    const sanitized = raw.map((x) => ({
      ...x,
      price: Number((x as any).price ?? 0) || 0,
      image: normalizeUrl(x.image),
      qty: Math.max(1, Number(x.qty) || 1),
    }));
    setCart(sanitized);
    setItems(sanitized);
    const c = getCoupon();
    if (c) {
      setCouponState(c);
      setCode(c.code);
    }
  }, []);

  const t = useMemo(() => totals(items, coupon), [items, coupon]);

  // Derived flag: any item unavailable or requested qty exceeds available
  const hasOOS = useMemo(() => {
    const entries = Object.entries(stockMap || {});
    if (!entries.length) return false; // unknown yet
    return entries.some(([id, s]) => !s.available || s.requested > s.available_stock);
  }, [stockMap]);

  async function checkStock() {
    if (!items.length) {
      setStockMap({});
      return;
    }
    setCheckingStock(true);
    setStockError(null);
    try {
      const payload = { items: items.map((it) => ({ product_id: it.id, quantity: it.qty })) };
      const res = await api.post("/orders/check-stock", payload);
      const data = res.data?.data || res.data;
      const list = data?.items || [];
      const map: Record<string | number, any> = {};
      for (const row of list) {
        map[row.product_id] = {
          available: !!row.available,
          available_stock: Number(row.available_stock ?? 0),
          requested: Number(row.requested ?? 0),
          product_name: row.product_name,
        };
      }
      setStockMap(map);
    } catch (err: any) {
      setStockError(err?.response?.data?.message || err?.message || "Failed to check stock");
    } finally {
      setCheckingStock(false);
    }
  }

  useEffect(() => {
    // Debounced stock check on cart changes
    const id = setTimeout(() => {
      checkStock();
    }, 200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(items)]);

  function onQtyChange(id: number | string, qty: number) {
    const s = stockMap[id as any];
    let nextQty = Math.max(1, qty);
    
    // Prevent increasing quantity if item is out of stock
    if (s && !s.available) {
      // Don't allow any changes for out of stock items
      return;
    }
    
    // Clamp qty to available stock if we have it
    if (s && typeof s.available_stock === 'number') {
      const maxAllowed = Math.max(0, s.available_stock);
      if (maxAllowed === 0) {
        // Item is out of stock, don't allow quantity changes
        return;
      }
      nextQty = Math.max(1, Math.min(nextQty, maxAllowed));
    }
    
    updateQty(id, nextQty);
    const raw = getCart();
    const sanitized = raw.map((x) => ({
      ...x,
      price: Number((x as any).price ?? 0) || 0,
      image: normalizeUrl(x.image),
      qty: Math.max(1, Number(x.qty) || 1),
    }));
    setCart(sanitized);
    setItems(sanitized);
    // Trigger a quick re-check to refresh availability for this item
    checkStock();
  }

  function onRemove(id: number | string) {
    removeItem(id);
    const raw = getCart();
    const sanitized = raw.map((x) => ({
      ...x,
      price: Number((x as any).price ?? 0) || 0,
      image: normalizeUrl(x.image),
      qty: Math.max(1, Number(x.qty) || 1),
    }));
    setCart(sanitized);
    setItems(sanitized);
  }

  function onClearCart() {
    clearCart();
    setItems([]);
    setCouponState(null);
    setCode("");
  }

  async function applyCoupon() {
    setCouponMsg(null);
    setLoadingCoupon(true);
    try {
      const res = await api.post("/coupons/validate", {
        code,
        order_amount: t.subtotal,
      });
      const c = res.data?.coupon || res.data?.data?.coupon || res.data;
      // Map backend coupon to frontend state
      const next: CouponState = {
        code: c.code || code.toUpperCase(),
        valid: true,
        discountAmount: c.discount_type === "fixed" ? Number(c.discount_value) : undefined,
        discountPercent: c.discount_type === "percentage" ? Number(c.discount_value) : undefined,
        message: "Coupon applied",
      };
      setCoupon(next);
      setCouponState(next);
      setCouponMsg("Coupon applied successfully");
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Invalid coupon";
      setCouponMsg(msg);
      clearCoupon();
      setCouponState(null);
    } finally {
      setLoadingCoupon(false);
    }
  }

  function removeAppliedCoupon() {
    clearCoupon();
    setCouponState(null);
    setCouponMsg(null);
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>

      {items.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center">
          <p className="mb-4">Your cart is empty.</p>
          <Link href="/" className="inline-block bg-[var(--primary)] text-white px-4 py-2 rounded-md">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white border rounded-lg">
            <table className="w-full text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="text-left p-3">Item</th>
                  <th className="text-left p-3">Price</th>
                  <th className="text-left p-3">Qty</th>
                  <th className="text-left p-3">Subtotal</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const s = stockMap[it.id as any];
                  const isUnavailable = s ? (!s.available || s.available_stock <= 0) : false;
                  const limited = s ? (s.available && s.available_stock < it.qty) : false;
                  return (
                  <tr key={String(it.id)} className={`border-b last:border-b-0 ${isUnavailable ? 'bg-red-50' : limited ? 'bg-amber-50' : ''}`}>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {it.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={it.image} alt={it.name} className="h-12 w-12 object-cover rounded" />
                        ) : (
                          <div className="h-12 w-12 bg-gray-100 rounded" />
                        )}
                        <div className="font-medium">
                          {it.name}
                          {s && (
                            <div className="text-xs mt-1">
                              {isUnavailable && <span className="text-red-600 font-medium">❌ Out of stock - Remove from cart</span>}
                              {!isUnavailable && limited && (
                                <span className="text-amber-700">⚠️ Only {s.available_stock} left in stock</span>
                              )}
                              {!isUnavailable && !limited && s.available_stock > 0 && (
                                <span className="text-green-600">✅ {s.available_stock} available</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">₹{Number(it.price ?? 0).toFixed(2)}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        min={1}
                        max={stockMap[it.id as any]?.available_stock ?? undefined}
                        value={it.qty}
                        onChange={(e) => onQtyChange(it.id, Number(e.target.value))}
                        disabled={isUnavailable}
                        className="w-24 border rounded px-2 py-1 disabled:opacity-60"
                      />
                      {s && typeof s.available_stock === 'number' && (
                        <div className="text-[11px] text-gray-600 mt-1">In stock: {Math.max(0, s.available_stock)}</div>
                      )}
                    </td>
                    <td className="p-3">₹{(Number(it.price ?? 0) * it.qty).toFixed(2)}</td>
                    <td className="p-3 text-right">
                      <button onClick={() => onRemove(it.id)} className="text-red-600 hover:underline">Remove</button>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
            <div className="flex justify-between p-3 border-t">
              <button onClick={onClearCart} className="text-sm text-gray-600 hover:underline">Clear cart</button>
              <div className="flex items-center gap-3">
                <button onClick={checkStock} className="text-sm text-gray-600 hover:underline" disabled={checkingStock}>
                  {checkingStock ? 'Checking stock…' : 'Refresh stock'}
                </button>
                <Link href="/" className="text-sm text-[var(--primary)] hover:underline">+ Add more items</Link>
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-4 h-fit">
            <h2 className="font-semibold mb-3">Order Summary</h2>

            <div className="mb-4">
              <div className="flex items-center gap-2">
                <input
                  className="flex-1 border rounded px-3 py-2"
                  placeholder="Coupon code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                />
                <button
                  onClick={applyCoupon}
                  disabled={loadingCoupon || !code}
                  className="bg-gray-900 text-white px-3 py-2 rounded-md disabled:opacity-60"
                >
                  {loadingCoupon ? "Applying..." : "Apply"}
                </button>
              </div>
              {coupon && (
                <div className="mt-2 text-sm text-green-700 flex items-center justify-between">
                  <span>Applied: {coupon.code}</span>
                  <button onClick={removeAppliedCoupon} className="text-red-600">Remove</button>
                </div>
              )}
              {couponMsg && <div className="mt-2 text-sm text-gray-700">{couponMsg}</div>}
              <p className="mt-2 text-xs text-gray-500">Note: Applying coupons requires sign-in.</p>
            </div>

            <div className="space-y-2 text-sm">
              {stockError && (
                <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
                  {stockError}
                </div>
              )}
              {hasOOS && (
                <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
                  Some items are out of stock or exceed available quantity. Please update your cart.
                </div>
              )}
              <div className="flex justify-between"><span>Subtotal</span><span>₹{t.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-₹{t.discount.toFixed(2)}</span></div>
              <div className="flex justify-between font-semibold text-lg pt-2 border-t"><span>Total</span><span>₹{t.total.toFixed(2)}</span></div>
            </div>

            <button
              className="mt-4 w-full bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60"
              disabled={hasOOS || checkingStock}
              onClick={() => router.push("/checkout")}
            >
              {hasOOS ? 'Resolve stock issues to proceed' : 'Checkout'}
            </button>

            <p className="mt-3 text-xs text-gray-500">Taxes and shipping calculated at checkout.</p>
            
            {/* Weight-based shipping notice */}
            {items.some(item => {
              const weight = Number((item as any).weightKg ?? (item as any).weight ?? 0) || 0;
              const qty = Math.max(1, Number(item.qty) || 1);
              const totalItemWeight = weight * qty;
              return weight === 0 || totalItemWeight > 10;
            }) && (
              <div className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                <strong>Shipping Notice:</strong> Some items have missing weight data or exceed 10kg. Our representative will contact you with final shipping costs.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
