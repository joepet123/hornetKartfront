export type CartItem = {
  id: number | string;
  name: string;
  price: number; // unit price
  qty: number;
  image?: string;
  // Optional per-unit weight in kilograms. Used for shipping calculations.
  weightKg?: number;
};

export type CouponState = {
  code: string;
  discountAmount?: number; // absolute discount
  discountPercent?: number; // percent (0-100)
  valid: boolean;
  message?: string;
};

const CART_KEY = "hk_cart";
const COUPON_KEY = "hk_coupon";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function setCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  try { window.dispatchEvent(new CustomEvent("cart:updated")); } catch {}
}

export function addItem(item: CartItem) {
  const cart = getCart();
  const idx = cart.findIndex((x) => String(x.id) === String(item.id));
  if (idx >= 0) {
    cart[idx].qty += item.qty;
  } else {
    cart.push(item);
  }
  setCart(cart);
}

export function updateQty(id: number | string, qty: number) {
  const cart = getCart().map((x) => (String(x.id) === String(id) ? { ...x, qty: Math.max(1, qty) } : x));
  setCart(cart);
}

export function removeItem(id: number | string) {
  const cart = getCart().filter((x) => String(x.id) !== String(id));
  setCart(cart);
}

export function clearCart() {
  setCart([]);
  clearCoupon();
}

export function cartItemCount(): number {
  return getCart().reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
}

export function getCoupon(): CouponState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(COUPON_KEY);
    return raw ? (JSON.parse(raw) as CouponState) : null;
  } catch {
    return null;
  }
}

export function setCoupon(coupon: CouponState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
}

export function clearCoupon() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(COUPON_KEY);
}

export function totals(items: CartItem[], coupon?: CouponState | null) {
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  let discount = 0;
  if (coupon?.valid) {
    if (coupon.discountAmount) discount += coupon.discountAmount;
    if (coupon.discountPercent) discount += (subtotal * coupon.discountPercent) / 100;
  }
  discount = Math.min(discount, subtotal);
  const total = subtotal - discount;
  return { subtotal, discount, total };
}
