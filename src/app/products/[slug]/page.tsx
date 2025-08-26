"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "../../../lib/api";
import { formatCurrency } from "../../../lib/format";
import { addItem } from "../../../lib/cart";
import { toggleWishlist, isWishlisted } from "../../../lib/wishlist";
import { idFromProductSlug, toProductSlug, slugify } from "../../../lib/slug";
import FaqList from "../../../components/FaqList";

type Product = {
  id: number;
  name: string;
  price: number;
  compare_at_price?: number;
  condition?: string;
  thumbnail_url?: string;
  images?: string[];
  description?: string;
  warranty?: string;
  specs?: Record<string, string | number | boolean> | Array<{ key: string; value: string }>; // flexible
  brand?: string;
  category?: string;
  stock?: number;
  weight_kg?: number; // from backend when available
};

function normalizeUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  if (/^https?:\/\//i.test(u)) return u;
  const base = (api.defaults.baseURL || '').replace(/\/$/, '');
  const path = String(u).replace(/^\/+/, '');
  return `${base}/${path}`;
}

// Temporary fallback until all products have weights
function fallbackWeightByCategory(category?: string): number | undefined {
  if (!category) return undefined;
  const key = category.toLowerCase();
  if (key.includes('camera') || key.includes('cctv')) return 0.35;
  if (key.includes('dvr') || key.includes('nvr')) return 1.2;
  if (key.includes('router') || key.includes('switch')) return 0.9;
  if (key.includes('access control') || key.includes('reader')) return 0.5;
  if (key.includes('fire') || key.includes('alarm')) return 0.6;
  return 0.8; // generic small electronics
}

function normalizeImages(arr: any): string[] | undefined {
  if (!Array.isArray(arr)) return undefined;
  const out: string[] = [];
  for (const it of arr) {
    if (!it) continue;
    if (typeof it === 'string') {
      const u = normalizeUrl(it);
      if (u) out.push(u);
    } else if (typeof it === 'object') {
      const cand = it.url || it.image_url || it.src || it.path || it.file || it.image || it.thumbnail_url;
      const u = normalizeUrl(cand);
      if (u) out.push(u);
    }
  }
  return out.length ? out : undefined;
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<number>(0);
  const [related, setRelated] = useState<Product[]>([]);
  const [relatedLoading, setRelatedLoading] = useState<boolean>(false);
  // Remind me modal state
  const [remindOpen, setRemindOpen] = useState(false);
  const [rmName, setRmName] = useState("");
  const [rmEmail, setRmEmail] = useState("");
  const [rmPhone, setRmPhone] = useState("");
  const [rmSubmitting, setRmSubmitting] = useState(false);
  const [rmMsg, setRmMsg] = useState<string | null>(null);

  const id = useMemo(() => idFromProductSlug(params?.slug as string), [params?.slug]);

  // Submit OOS reminder (component scope)
  const submitReminder = async () => {
    if (!product) return;
    setRmMsg(null);
    if (!rmName || !rmEmail) { setRmMsg("Please enter your name and email"); return; }
    setRmSubmitting(true);
    try {
      await api.post('/stock-reminders', {
        product_id: product.id,
        product_name: product.name,
        customer_name: rmName,
        customer_email: rmEmail,
        customer_phone: rmPhone || undefined,
      });
      setRmMsg("We will notify you as soon as it is back in stock.");
      setRmName(""); setRmEmail(""); setRmPhone("");
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed to submit reminder';
      setRmMsg(String(msg));
    } finally {
      setRmSubmitting(false);
    }
  };

  useEffect(() => {
    if (!id) { setError("Invalid product URL"); setLoading(false); return; }
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/products/${id}`);
        const p = res.data?.data ?? res.data;
        const mapped: Product = {
          id: p.id,
          name: p.name,
          price: Number(p.base_price ?? p.price ?? 0),
          compare_at_price: ((): number | undefined => {
            const cap = p.compare_at_price ?? p.mrp ?? p.list_price;
            const num = cap != null ? Number(cap) : NaN;
            return isNaN(num) ? undefined : num;
          })(),
          condition: p.product_condition ?? p.condition,
          thumbnail_url: normalizeUrl(p.main_image ?? p.thumbnail_url),
          images: normalizeImages(p.images) ?? (p.main_image ? [normalizeUrl(p.main_image)!] : undefined),
          description: p.description,
          warranty: p.warranty || p.warranty_info || p.warranty_text,
          specs: p.specs,
          brand: p.brand,
          category: p.category,
          stock: typeof p.stock === 'number' ? p.stock : (typeof p.quantity === 'number' ? p.quantity : undefined),
          weight_kg: ((): number | undefined => {
            const w = p.weight_kg ?? p.weight ?? p.weightKg;
            const num = w != null ? Number(w) : NaN;
            if (!isNaN(num) && num > 0) return num;
            const fb = fallbackWeightByCategory(p.category);
            return fb;
          })(),
        };
        setProduct(mapped);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load product");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Load related products by brand/category once main product is loaded
  useEffect(() => {
    const loadRelated = async () => {
      if (!product) return;
      try {
        setRelatedLoading(true);
        // Try server-side filtering first (if backend supports), otherwise fallback.
        const params: any = { limit: 12 };
        if (product.brand) params.brand = product.brand;
        if (product.category) params.category = product.category;
        let list: any[] = [];
        try {
          const r = await api.get('/products', { params });
          const payload = r.data?.data ?? r.data;
          list = Array.isArray(payload) ? payload : [];
        } catch {
          const r = await api.get('/products');
          const payload = r.data?.data ?? r.data;
          list = Array.isArray(payload) ? payload : [];
        }
        const mapped: Product[] = list
          .filter((p: any) => p && p.id !== product.id)
          .filter((p: any) => (product.brand && p.brand === product.brand) || (product.category && p.category === product.category))
          .slice(0, 8)
          .map((p: any) => ({
            id: p.id,
            name: p.name,
            price: Number(p.base_price ?? p.price ?? 0),
            condition: p.product_condition ?? p.condition,
            thumbnail_url: ((): string | undefined => {
              const u = p.main_image ?? p.thumbnail_url;
              if (!u) return undefined;
              if (/^https?:\/\//i.test(u)) return u;
              const base = (api.defaults.baseURL || '').replace(/\/$/, '');
              const path = String(u).replace(/^\/+/, '');
              return `${base}/${path}`;
            })(),
          }));
        setRelated(mapped);
      } finally {
        setRelatedLoading(false);
      }
    };
    loadRelated();
  }, [product]);

  if (loading) return <div className="container mx-auto px-4 py-10">Loading product...</div>;
  if (error || !product) return (
    <div className="container mx-auto px-4 py-10">
      <div className="text-red-600 mb-3">{error || "Product not found"}</div>
      <Link href="/products" className="text-[var(--primary)] underline">Back to products</Link>
    </div>
  );

  const images: string[] = Array.isArray(product.images) && product.images.length
    ? product.images
    : (product.thumbnail_url ? [product.thumbnail_url] : []);
  const heroImage = images[activeImage] || images[0];
  const handleAddToCart = () => {
    if (!(product.stock && product.stock > 0)) return;
    addItem({ id: product.id, name: product.name, price: product.price, qty: 1, image: product.thumbnail_url, weightKg: product.weight_kg });
    setToast("Added to cart");
    setTimeout(() => setToast(null), 1800);
  };

  const handleBuyNow = () => {
    if (!(product.stock && product.stock > 0)) return;
    addItem({ id: product.id, name: product.name, price: product.price, qty: 1, image: product.thumbnail_url, weightKg: product.weight_kg });
    router.push("/checkout");
  };

  return (
    <>
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-12 md:py-16">
          <div className="text-xs opacity-95 mb-2">
            <Link href="/products" className="underline">Products</Link>
            {product.category && (
              <>
                <span> / </span>
                <Link href={`/category/${slugify(product.category)}`} className="underline">{product.category}</Link>
              </>
            )}
          </div>
          <h1 className="text-2xl md:text-4xl font-bold mb-2">{product.name}</h1>
          <p className="hk-subheading max-w-2xl mx-auto">
            {product.brand ? `${product.brand} • ` : ""}
            {product.category ? (
              <Link href={`/category/${slugify(product.category)}`} className="underline">{product.category}</Link>
            ) : (product.condition || "Refurbished")}
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 grid gap-8 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div
            className="aspect-video bg-gray-100 rounded-lg mb-3 border"
            style={{ backgroundImage: heroImage ? `url(${heroImage})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
          />
          {images.length > 1 && (
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-5 lg:grid-cols-6 gap-2">
              {images.slice(0, 6).map((img, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`View image ${i + 1}`}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded border ${activeImage === i ? 'ring-2 ring-[var(--primary)]' : ''}`}
                  style={{ backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right panel: details + CTAs */}
        <aside className="h-fit">
          <div className="border rounded-xl p-5 bg-white shadow-sm relative">
            {/* Moved wishlist button to top-right for better layout */}
            <button
              aria-label="Toggle wishlist"
              onClick={() => {
                const wasWishlisted = isWishlisted(product.id);
                toggleWishlist({ id: product.id, name: product.name, price: product.price, image: product.thumbnail_url, weightKg: product.weight_kg });
                setToast(wasWishlisted ? "Removed from wishlist" : "Added to wishlist");
                setTimeout(() => setToast(null), 1800);
              }}
              className={`absolute top-3 right-3 px-2 py-1 rounded border bg-[#e6f0fb]/90 hover:bg-[var(--primary)] hover:text-white border-[#cfe2f8] ${isWishlisted(product.id) ? 'text-red-500' : ''}`}
              title={isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {isWishlisted(product.id) ? '♥' : '♡'}
            </button>
            <div className="text-xs text-gray-600 mb-1">{product.brand || product.category || product.condition || 'Refurbished'}</div>
            <h1 className="text-2xl font-semibold mb-2 leading-snug">{product.name}</h1>
            <div className="flex items-center justify-between mb-1">
              <div className="text-2xl font-semibold">{formatCurrency(product.price)}</div>
              <span className={`text-xs px-2 py-1 rounded ${product.stock && product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {product.stock && product.stock > 0 ? 'In stock' : 'Out of stock'}
              </span>
            </div>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm text-gray-600">
                  <span className="line-through mr-2">{formatCurrency(product.compare_at_price)}</span>
                  <span className="uppercase tracking-wide text-[10px] text-gray-500">MRP (New)</span>
                </div>
                <div className="text-sm text-green-700 font-medium">
                  You save {formatCurrency(product.compare_at_price - product.price)} ({Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}% off)
                </div>
              </div>
            )}
            {/* CTAs moved to bottom */}

            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-2">Product <span className="hk-underline">Description</span></h2>
              <div className="prose max-w-none text-gray-700 text-sm leading-6">
                {product.description ? product.description : 'This product is quality-checked and refurbished by experts. Contact us for bulk orders or more details.'}
              </div>
            </div>

            {product.warranty && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-2"><span className="hk-underline">Warranty</span></h2>
                <div className="text-sm text-gray-700">{product.warranty}</div>
              </div>
            )}

            <div className="mb-4">
              <h2 className="text-lg font-semibold mb-2"><span className="hk-underline">Specifications</span></h2>
              <div className="grid md:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                {Array.isArray(product.specs) ? (
                  product.specs.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between border-b py-1">
                      <div className="text-gray-600">{item.key}</div>
                      <div className="font-medium">{String(item.value)}</div>
                    </div>
                  ))
                ) : product.specs && typeof product.specs === 'object' ? (
                  Object.entries(product.specs).map(([k, v], idx) => (
                    <div key={idx} className="flex justify-between border-b py-1">
                      <div className="text-gray-600">{k}</div>
                      <div className="font-medium">{String(v)}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-600">No specification details provided.</div>
                )}
              </div>
            </div>

            {/* Bottom CTAs */}
            <div className="mt-4 flex flex-col sm:flex-row gap-2">
              {product.stock && product.stock > 0 ? (
                <>
                  <button
                    onClick={handleAddToCart}
                    className="px-4 py-2 rounded-md w-full sm:flex-1 bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8]"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="px-4 py-2 rounded-md w-full sm:flex-1 bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8]"
                  >
                    Buy Now
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="px-4 py-2 rounded-md w-full sm:flex-1 bg-gray-200 text-gray-600 border cursor-not-allowed"
                    disabled
                  >
                    Out of Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => { setRemindOpen(true); setRmMsg(null); }}
                    className="px-4 py-2 rounded-md w-full sm:flex-1 bg-[var(--primary)] text-white border border-[#cfe2f8]"
                  >
                    Remind me
                  </button>
                </>
              )}
            </div>
            <div className="mt-3 font-semibold text-[var(--primary)]">Secure checkout. COD, UPI and Cards accepted.</div>
          </div>
        </aside>
      </div>

      {/* Related products */}
      <div className="container mx-auto px-4 pb-10">
        <h3 className="text-xl font-semibold mb-4">Related <span className="hk-underline">Products</span></h3>
        {relatedLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="border rounded-lg p-3 animate-pulse">
                <div className="aspect-video bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-1" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : related.length === 0 ? (
          <p className="text-sm text-gray-600">No related products found.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <Link key={p.id} href={`/products/${toProductSlug(p.name, p.id)}`} className="border rounded-lg p-3 hover:shadow-sm transition block">
                <div
                  className="aspect-video bg-gray-100 rounded mb-2"
                  style={{ backgroundImage: p.thumbnail_url ? `url(${p.thumbnail_url})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
                />
                <div className="text-sm font-medium line-clamp-2 mb-1">{p.name}</div>
                <div className="text-[var(--primary)] text-sm">{formatCurrency(p.price)}</div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* FAQs for product detail (moved below related products) */}
      <section className="hk-section-gap" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
        <div className="container mx-auto px-4">
          <h3 className="hk-section-title mb-6 text-center"><span className="hk-underline">FAQs</span></h3>
          <FaqList
            items={[
              { q: 'What details are provided on your product pages?', a: 'Each product page includes specifications, features, warranty information, and pricing for refurbished IT and ELV equipment.' },
              { q: 'Do you provide multiple images of refurbished products?', a: 'Yes, all product pages feature real images of refurbished items for transparency.' },
              { q: 'Are prices for refurbished products fixed?', a: 'Prices are set competitively but bulk buyers and resellers can request special quotes.' },
              { q: 'Do product pages include warranty details?', a: 'Yes, warranty information is clearly mentioned on each product listing.' },
              { q: 'Can I compare multiple products on your website?', a: 'Yes, our site allows product comparison to help you choose the best refurbished solution.' },
              { q: 'Do you display stock availability on product pages?', a: 'Yes, product pages show live stock status for easy order planning.' },
              { q: 'Are refurbished product specifications 100% accurate?', a: 'Yes, all specs are verified before publishing on our product pages.' },
              { q: 'Do you provide product reviews and ratings?', a: 'Yes, customers can share genuine reviews on product pages for buyer confidence.' },
              { q: 'Can I request additional details for a product?', a: 'Yes, you can contact our support team for extra specifications or custom configurations.' },
              { q: 'Why should I trust your product listings?', a: 'Because each refurbished item is tested, certified, and listed with transparent details and warranty coverage.' },
            ]}
          />
        </div>
      </section>
    </div>
    {toast && (
      <div className="fixed bottom-4 right-4 bg-red-600 text-white px-4 py-2 rounded-md shadow-lg z-50">{toast}</div>
    )}
    {remindOpen && (
      <div className="fixed inset-0 bg-black/40 grid place-items-center z-50" onClick={() => setRemindOpen(false)}>
        <div className="bg-white rounded-lg shadow-lg w-[92vw] max-w-md max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
          <div className="sticky top-0 z-10 bg-white flex items-center justify-between px-5 pt-4 pb-3 border-b">
            <h3 className="text-lg font-semibold">Remind me when available</h3>
            <button onClick={() => setRemindOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          <div className="px-5 py-4">
            <div className="text-sm text-gray-600 mb-3">{product.name}</div>
            <div className="space-y-3">
              <input className="w-full border rounded px-3 py-2" placeholder="Your name" value={rmName} onChange={(e)=>setRmName(e.target.value)} />
              <input className="w-full border rounded px-3 py-2" placeholder="Email" type="email" value={rmEmail} onChange={(e)=>setRmEmail(e.target.value)} />
              <input className="w-full border rounded px-3 py-2" placeholder="Phone (optional)" value={rmPhone} onChange={(e)=>setRmPhone(e.target.value)} />
            {rmMsg && (
              <div className={`text-sm ${rmMsg.toLowerCase().includes('fail') || rmMsg.toLowerCase().includes('error') ? 'text-red-600' : 'text-green-700'}`}>
                {rmMsg}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={submitReminder}
                disabled={rmSubmitting}
                className="w-full sm:flex-1 px-4 py-2 rounded-md bg-[var(--primary)] text-white disabled:opacity-60"
              >
                {rmSubmitting ? 'Submitting...' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={() => setRemindOpen(false)}
                className="w-full sm:flex-1 px-4 py-2 rounded-md border"
              >
                Close
              </button>
            </div>
            <div className="text-xs text-gray-500">We will email you when the item is back in stock. You can unsubscribe anytime.</div>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
