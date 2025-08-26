export type WishlistItem = {
  id: number | string;
  name: string;
  price?: number;
  image?: string;
  // Optional per-unit weight in kilograms. Used for shipping calculations when moving to cart.
  weightKg?: number;
};

const WISHLIST_KEY = "hk_wishlist";
const AUTH_TOKEN_KEY = "auth_token";

// Lazy import to avoid SSR issues
let api: any;
function getApi() {
  if (!api) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      api = require("./api").api;
    } catch {}
  }
  return api;
}

function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  try { return !!localStorage.getItem(AUTH_TOKEN_KEY); } catch { return false; }
}

export function getWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? (JSON.parse(raw) as WishlistItem[]) : [];
  } catch {
    return [];
  }
}

export function setWishlist(items: WishlistItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  try { window.dispatchEvent(new CustomEvent("wishlist:updated")); } catch {}
}

export function isWishlisted(id: number | string) {
  return getWishlist().some((x) => String(x.id) === String(id));
}

export function addToWishlist(item: WishlistItem) {
  const list = getWishlist();
  if (!list.some((x) => String(x.id) === String(item.id))) {
    list.push(item);
    setWishlist(list);
  }
}

export function removeFromWishlist(id: number | string) {
  const list = getWishlist().filter((x) => String(x.id) !== String(id));
  setWishlist(list);
}

export function toggleWishlist(item: WishlistItem) {
  if (isWishlisted(item.id)) removeFromWishlist(item.id);
  else addToWishlist(item);
}

export function wishlistCount(): number {
  return getWishlist().length;
}

// =========================
// Backend-integrated helpers
// =========================

// Fetch wishlist (uses backend if authed, else localStorage)
export async function fetchWishlist(): Promise<WishlistItem[]> {
  if (!isAuthenticated()) return getWishlist();
  const client = getApi();
  if (!client) return getWishlist();
  try {
    // Use a reasonably high limit to fetch all items. Adjust if server adds hard caps.
    const res = await client.get(`/wishlist`, { params: { page: 1, limit: 1000 } });
    const list = (res.data?.wishlist || []) as any[];
    // Map API rows to WishlistItem
    const mapped: WishlistItem[] = list.map((row) => ({
      id: row.product_id ?? row.id,
      name: row.name ?? row.product_name ?? "",
      price: row.base_price !== undefined ? Number(row.base_price) : undefined,
      image: row.main_image ?? row.image_url ?? undefined,
    }));
    return mapped;
  } catch {
    return getWishlist();
  }
}

export async function addToWishlistAsync(item: WishlistItem): Promise<void> {
  if (!isAuthenticated()) {
    addToWishlist(item);
    return;
  }
  const client = getApi();
  if (!client) { addToWishlist(item); return; }
  try {
    await client.post(`/wishlist`, { product_id: item.id });
    try { window.dispatchEvent(new CustomEvent("wishlist:updated")); } catch {}
  } catch {
    // Fallback to local on failure
    addToWishlist(item);
  }
}

export async function removeFromWishlistAsync(id: number | string): Promise<void> {
  if (!isAuthenticated()) {
    removeFromWishlist(id);
    return;
  }
  const client = getApi();
  if (!client) { removeFromWishlist(id); return; }
  try {
    await client.delete(`/wishlist/${id}`);
    try { window.dispatchEvent(new CustomEvent("wishlist:updated")); } catch {}
  } catch {
    // Fallback to local on failure
    removeFromWishlist(id);
  }
}

export async function checkWishlistedAsync(id: number | string): Promise<boolean> {
  if (!isAuthenticated()) return isWishlisted(id);
  const client = getApi();
  if (!client) return isWishlisted(id);
  try {
    const res = await client.get(`/wishlist/check/${id}`);
    return !!res.data?.in_wishlist;
  } catch {
    return isWishlisted(id);
  }
}

export async function wishlistCountAsync(): Promise<number> {
  if (!isAuthenticated()) return wishlistCount();
  const client = getApi();
  if (!client) return wishlistCount();
  try {
    // Query minimal page to read total count from pagination
    const res = await client.get(`/wishlist`, { params: { page: 1, limit: 1 } });
    const total = res.data?.pagination?.total;
    return typeof total === "number" ? total : 0;
  } catch {
    return wishlistCount();
  }
}
