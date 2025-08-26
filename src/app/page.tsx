"use client";
import Link from "next/link";
import { toProductSlug, slugify } from "../lib/slug";
import { Shield, Truck, Award, Wrench, PackageSearch, Star, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { addItem } from "../lib/cart";
import { toggleWishlist, isWishlisted } from "../lib/wishlist";
import FaqList from "../components/FaqList";

type Product = { id: number; name: string; price: number; condition?: string; thumbnail_url?: string; weight_kg?: number };
type Category = { id: number; name: string; slug?: string; image_url?: string | null };

function normalizeUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  if (/^https?:\/\//i.test(u)) return u;
  let base = (api.defaults.baseURL || '').replace(/\/$/, '');
  let path = String(u).trim();
  // remove leading slashes
  path = path.replace(/^\/+/, '');
  // If base ends with /public and path starts with public/, drop duplicate public
  if (/\/public$/i.test(base) && /^public\//i.test(path)) {
    path = path.replace(/^public\//i, '');
  }
  return `${base}/${path}`;
}
const CATEGORIES = [
  "CCTV & Surveillance",
  "Fire Alarm Systems",
  "Access Control & Barriers",
  "PA Systems",
  "Intercoms",
  "IP-PBX & VoIP",
  "AV Conferencing",
  "Networking Components",
  "Cables & Accessories",
  "Used Laptops & Desktops",
  "Servers, UPS",
  "Spare Parts",
];

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [pageNum, setPageNum] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [wishTick, setWishTick] = useState(0); // force rerender on wishlist toggle
  const [homeCategories, setHomeCategories] = useState<Category[]>([]);
  const [cartNotification, setCartNotification] = useState<string | null>(null);
  const displayCatalog = (catalog && catalog.length ? catalog : (featured && featured.length ? featured.slice(0,8) : []));

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/products", { params: { limit: 8 } });
        const raw = Array.isArray(res.data?.products)
          ? res.data.products
          : (Array.isArray(res.data?.data?.products) ? res.data.data.products : []);
        const list: Product[] = raw.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: Number(p.base_price ?? p.price ?? 0),
          condition: p.product_condition ?? p.condition,
          thumbnail_url: normalizeUrl(p.main_image ?? p.thumbnail_url),
          weight_kg: ((): number | undefined => {
            const w = p.weight_kg ?? p.weightKg ?? p.weight;
            const n = w != null ? Number(w) : NaN;
            return isNaN(n) ? undefined : n;
          })(),
        }));
        setFeatured(list);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  // Fetch categories for homepage section
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/categories', { params: { is_active: 1, limit: 12 } });
        const list = Array.isArray((res.data as any)?.categories)
          ? (res.data as any).categories
          : (Array.isArray((res.data as any)?.data?.categories)
            ? (res.data as any).data.categories
            : (Array.isArray(res.data) ? res.data : []));
        const mapped: Category[] = list.map((c: any) => ({
          id: Number(c.id),
          name: String(c.name),
          slug: c.slug ? String(c.slug) : undefined,
          image_url: c.image_url ? String(c.image_url) : undefined,
        })).filter(c => c.id && c.name);
        setHomeCategories(mapped);
      } catch {
        // ignore and keep placeholders
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/products", { params: { limit: 12, page: 1 } });
        const raw = Array.isArray(res.data?.products)
          ? res.data.products
          : (Array.isArray(res.data?.data?.products) ? res.data.data.products : []);
        const list: Product[] = raw.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: Number(p.base_price ?? p.price ?? 0),
          condition: p.product_condition ?? p.condition,
          thumbnail_url: normalizeUrl(p.main_image ?? p.thumbnail_url),
          weight_kg: ((): number | undefined => {
            const w = p.weight_kg ?? p.weightKg ?? p.weight;
            const n = w != null ? Number(w) : NaN;
            return isNaN(n) ? undefined : n;
          })(),
        }));
        setCatalog(list);
        setPageNum(1);
      } catch {}
    })();
  }, []);

  async function loadMore() {
    const next = pageNum + 1;
    setLoadingMore(true);
    try {
      const res = await api.get("/products", { params: { limit: 12, page: next } });
      const raw = Array.isArray(res.data?.products) ? res.data.products : [];
      const list: Product[] = raw.map((p: any) => ({
        id: p.id,
        name: p.name,
        price: Number(p.base_price ?? p.price ?? 0),
        condition: p.product_condition ?? p.condition,
        thumbnail_url: normalizeUrl(p.main_image ?? p.thumbnail_url),
        weight_kg: ((): number | undefined => {
          const w = p.weight_kg ?? p.weightKg ?? p.weight;
          const n = w != null ? Number(w) : NaN;
          return isNaN(n) ? undefined : n;
        })(),
      }));
      if (list.length) {
        setCatalog(prev => [...prev, ...list]);
        setPageNum(next);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  function handleAddToCart(product: Product) {
    addItem({ id: product.id, name: product.name, price: product.price, qty: 1, image: product.thumbnail_url, weightKg: product.weight_kg });
    setCartNotification(`${product.name} added to cart`);
    setTimeout(() => setCartNotification(null), 3000);
  }

  return (
    <div>
      {/* Cart Notification */}
      {cartNotification && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fade-in">
          {cartNotification}
        </div>
      )}
      {/* Hero - video background */}
      <section className="relative overflow-hidden">
        {/* Video Background */}
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/hornetkart.mp4" type="video/mp4" />
        </video>
        
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)]/50 via-[#4e93d8]/40 to-transparent" />
        
        {/* Decorative SVG */}
        <svg className="absolute -top-24 -right-24 w-[520px] h-[520px] opacity-10" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <path fill="#ffffff" d="M45.4,-75.5C57.6,-66.5,65.2,-51.5,71.2,-36.9C77.2,-22.2,81.5,-7.8,81.4,6.1C81.4,20.1,77,33.6,68.9,45.1C60.8,56.7,49.1,66.2,35.8,73.4C22.4,80.6,11.2,85.6,-2.1,89.1C-15.5,92.5,-31,94.4,-44.8,89.6C-58.7,84.9,-70.9,73.6,-79.2,59.5C-87.6,45.4,-92.2,28.6,-92.4,12C-92.7,-4.6,-88.6,-20.9,-81.5,-36.6C-74.3,-52.3,-64.1,-67.4,-50.2,-76.1C-36.2,-84.8,-18.1,-87.1,-1.2,-84.8C15.6,-82.6,31.2,-76.6,45.4,-75.5Z" transform="translate(100 100)" />
        </svg>
        
        {/* Content */}
        <div className="relative container mx-auto px-4 py-20 md:py-44 text-white text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl md:text-5xl font-bold mb-4 drop-shadow-lg leading-tight">Tested by <span className="hk-underline">Experts</span>. Trusted by Professionals.</h1>
            <p className="max-w-2xl mx-auto hk-subheading leading-7 opacity-95 mb-6 drop-shadow px-4">
              Premium <span className="hk-underline">refurbished ELV & IT equipment</span> at unbeatable prices. Quality checked, warranty-backed, delivered fast.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center px-4">
              <Link href="/products" className="px-6 py-3 rounded-md font-medium bg-white/90 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-white/20 backdrop-blur-sm text-center transition-colors">Shop Refurbished</Link>
              <Link href="/we-repair" className="px-6 py-3 rounded-md font-medium bg-white/90 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-white/20 backdrop-blur-sm text-center transition-colors">We Repair</Link>
            </div>
          </div>
        </div>
      </section>
      {/* Repair + Bulk CTAs */}
      <section className="container mx-auto px-4 hk-section-gap grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="hk-card hk-hover-3d rounded-xl border p-6 bg-white text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
            <Wrench className="w-6 h-6 text-[var(--primary)]" />
            <h3 className="hk-card-title">Repair Services</h3>
          </div>
          <p className="text-[16px] text-gray-600 mb-4">Certified technicians for CCTV, Fire Alarm, Access Control and more.</p>
          <Link href="/we-repair" className="text-[16px] text-[var(--primary)] font-medium inline-block">Request a repair →</Link>
        </div>
        <div className="hk-card hk-hover-3d rounded-xl border p-6 bg-white text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
            <PackageSearch className="w-6 h-6 text-[var(--primary)]" />
            <h3 className="hk-card-title">Bulk Orders</h3>
          </div>
          <p className="text-[16px] text-gray-600 mb-4">Get the best quote for large quantity ELV & IT equipment.</p>
          <Link href="/bulk-orders" className="text-[16px] text-[var(--primary)] font-medium inline-block">Request a quote →</Link>
        </div>
      </section>

      {/* Shop our refurbished equipments (12 + load more) */}
      <section className="container mx-auto px-4 py-12 hk-section-gap">
        <div className="mb-6 text-center">
          <h2 className="hk-section-title">Shop our <span className="hk-underline">Refurbished</span> <span className="hk-underline">Equipments</span></h2>
          <p className="text-gray-700 text-[18px] md:text-[19px] leading-7 mt-2">Handpicked ELV & IT devices at great prices</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
          {displayCatalog.length === 0 && (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="hk-card hk-hover-3d border rounded-xl p-3 animate-pulse">
                <div className="aspect-video bg-gray-100 rounded-lg mb-3" />
                <div className="h-3 bg-gray-100 rounded w-2/3 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))
          )}
          {displayCatalog.map((p) => (
            <div key={p.id} className="hk-card hk-hover-3d border rounded-xl p-3 bg-white relative isolate">
              <button
                aria-label="Toggle wishlist"
                onClick={() => { toggleWishlist({ id: p.id, name: p.name, price: p.price, image: p.thumbnail_url, weightKg: p.weight_kg }); setWishTick((t)=>t+1); }}
                className={`absolute top-2 right-2 text-sm px-2 py-1 rounded border bg-[#e6f0fb]/90 hover:bg-[var(--primary)] hover:text-white border-[#cfe2f8] ${isWishlisted(p.id) ? 'text-red-500' : ''}`}
              >
                {isWishlisted(p.id) ? '♥' : '♡'}
              </button>
              <div className="aspect-video bg-gray-100 rounded-lg mb-3 pointer-events-none" style={{ backgroundImage: `url(${p.thumbnail_url || ""})`, backgroundSize: 'cover' }} />
              <div className="text-xs text-gray-600 text-center">{p.condition || 'Refurbished'}</div>
              <div className="font-medium truncate text-center" title={p.name}>{p.name}</div>
              <div className="text-[var(--primary)] font-semibold text-center">₹{p.price}</div>
              <div className="mt-2 flex flex-col sm:flex-row gap-2 text-xs sm:text-sm relative z-10">
                <Link href={`/products/${toProductSlug(p.name, p.id)}`} className="px-3 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] flex-1 text-center">View</Link>
                <button
                  className="px-3 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] flex-1 text-center"
                  onClick={() => handleAddToCart(p)}
                >
                  Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button onClick={loadMore} disabled={loadingMore} className="w-full sm:w-auto px-6 py-3 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] disabled:opacity-50">
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
          <Link href="/products" className="w-full sm:w-auto px-6 py-3 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] text-center">View all products</Link>
        </div>
      </section>

      {/* Why Refurbished */}
      <section className="container mx-auto px-4 hk-section-gap">
        <div className="mb-6 text-center">
          <h2 className="hk-section-title">Why <span className="hk-underline">HornetKart</span> for Refurbished IT & ELV Equipment?</h2>
          <p className="text-gray-700 text-[18px] md:text-[19px] leading-7 mt-2">Quality checked, warranty-backed, delivered fast</p>
        </div>
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="hk-card hk-hover-3d p-6 text-center">
            <Shield className="w-12 h-12 text-[var(--primary)] mx-auto mb-3" />
            <h4 className="hk-card-title mb-2">Quality Guaranteed</h4>
            <p className="text-sm text-gray-600">Thoroughly tested and certified by experts.</p>
          </div>
          <div className="hk-card hk-hover-3d p-6 text-center">
            <Truck className="w-12 h-12 text-[var(--primary)] mx-auto mb-3" />
            <h4 className="hk-card-title mb-2">Fast Delivery</h4>
            <p className="text-sm text-gray-600">Reliable shipping across India.</p>
          </div>
          <div className="hk-card hk-hover-3d p-6 text-center">
            <Award className="w-12 h-12 text-[var(--primary)] mx-auto mb-3" />
            <h4 className="hk-card-title mb-2">Best Value</h4>
            <p className="text-sm text-gray-600">Save more with refurbished equipment.</p>
          </div>
        </div>

        {/* Why Choose HornetKart - detailed bullets */}
        <div className="max-w-5xl mx-auto mt-8">
          <p className="text-base text-gray-700 text-center max-w-3xl mx-auto mb-5">
            At HornetKart, we make refurbished IT & ELV solutions affordable, reliable, and sustainable for businesses, institutions, and individuals.
            Customers across PAN India, UAE, Asia & Tier 2–3 countries trust us for:
          </p>
          <div className="grid sm:grid-cols-2 gap-4 text-base text-gray-700">
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Wide Product Range</div>
              <div>CCTV, Fire Alarms, Networking, Servers, Laptops, VoIP, and genuine spare parts — all in one place.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Certified Quality</div>
              <div>Every product is tested, repaired, and quality-checked for safe, reliable performance.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Warranty & Support</div>
              <div>All devices come with warranty and after-sales technical support.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Up to 70% Savings</div>
              <div>Get enterprise-grade equipment at a fraction of new costs.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Eco-Friendly Choice</div>
              <div>Cut costs while reducing e-waste and supporting sustainability.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Bulk Orders & Custom Solutions</div>
              <div>Special pricing for offices, institutions, and large-scale projects.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Fast Global Delivery</div>
              <div>Quick shipping across India, UAE, Asia & Tier 2–3 markets.</div>
            </div>
            <div className="hk-card hk-hover-3d p-4" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="font-semibold mb-1 flex items-center"><CheckCircle className="w-4 h-4 text-[var(--primary)] mr-2" />Trusted Brands</div>
              <div>Dell, HP, Lenovo, Cisco, Hikvision, Honeywell & more.</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap justify-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-sm text-white text-[15px]" style={{ backgroundColor: 'var(--primary)' }}>Affordable pricing with bulk discounts</span>
              <span className="inline-flex items-center px-3 py-1 rounded-sm text-white text-[15px]" style={{ backgroundColor: 'var(--primary)' }}>Certified refurbished equipment with warranty</span>
              <span className="inline-flex items-center px-3 py-1 rounded-sm text-white text-[15px]" style={{ backgroundColor: 'var(--primary)' }}>Wide selection from leading brands</span>
              <span className="inline-flex items-center px-3 py-1 rounded-sm text-white text-[15px]" style={{ backgroundColor: 'var(--primary)' }}>Fast delivery & dedicated support</span>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="container mx-auto px-4 hk-section-gap">
        <div className="mb-6 text-center">
          <h2 className="hk-section-title">Shop by <span className="hk-underline">Category</span></h2>
          <div className="mt-1"><Link href="/products" className="text-[var(--primary)]">All products →</Link></div>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(homeCategories.length ? homeCategories : []).map((c) => {
            const slug = c.slug || slugify(c.name);
            const primary = normalizeUrl(c.image_url);
            const fallback1 = normalizeUrl(`uploads/categories/${slug}.webp`);
            const fallback2 = normalizeUrl(`public/uploads/categories/${slug}.webp`);
            return (
              <Link key={c.id} href={`/category/${slug}`} className="group hk-card hk-hover-3d p-4">
                <div className="aspect-video rounded-lg overflow-hidden mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={primary || fallback1 || ''}
                    alt={c.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      const tried = img.getAttribute('data-fidx') || '0';
                      if (tried === '0' && fallback1) { img.src = fallback1; img.setAttribute('data-fidx','1'); return; }
                      if (tried === '1' && fallback2) { img.src = fallback2; img.setAttribute('data-fidx','2'); return; }
                      // final fallback: hide broken image area to gradient
                      img.style.display = 'none';
                      const parent = img.parentElement; if (parent) parent.appendChild(Object.assign(document.createElement('div'), { className: 'w-full h-full bg-gradient-to-br from-gray-100 to-gray-200' }));
                    }}
                  />
                </div>
                <div className="font-medium group-hover:text-[var(--primary)]">{c.name}</div>
              </Link>
            );
          })}
          {homeCategories.length === 0 && (
            CATEGORIES.map((c) => {
              const slug = slugify(c);
              const fallback1 = normalizeUrl(`uploads/categories/${slug}.webp`);
              const fallback2 = normalizeUrl(`public/uploads/categories/${slug}.webp`);
              return (
                <Link key={c} href={`/category/${slug}`} className="hk-card hk-hover-3d p-4">
                  <div className="aspect-video rounded-lg overflow-hidden mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={fallback1 || ''}
                      alt={c}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (img.getAttribute('data-fidx') !== '1' && fallback2) { img.src = fallback2; img.setAttribute('data-fidx','1'); return; }
                        img.style.display = 'none';
                        const parent = img.parentElement; if (parent) parent.appendChild(Object.assign(document.createElement('div'), { className: 'w-full h-full bg-gradient-to-br from-gray-100 to-gray-200' }));
                      }}
                    />
                  </div>
                  <div className="font-medium group-hover:text-[var(--primary)]">{c}</div>
                </Link>
              );
            })
          )}
        </div>
      </section>

      {/* Featured Products (from API) */}
      <section className="container mx-auto px-4 pb-12 hk-section-gap">
        <div className="mb-6 text-center">
          <h2 className="hk-section-title">Latest <span className="hk-underline">Products</span></h2>
          <div className="text-sm"><Link href="/products" className="text-[var(--primary)]">Browse all →</Link></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featured.length === 0 && (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="hk-card hk-hover-3d border rounded-xl p-3 animate-pulse">
                <div className="aspect-video bg-gray-100 rounded-lg mb-3" />
                <div className="h-3 bg-gray-100 rounded w-2/3 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))
          )}
          {featured.map((p) => (
            <div key={p.id} className="hk-card hk-hover-3d border rounded-xl p-3 bg-white relative isolate">
              <button
                aria-label="Toggle wishlist"
                onClick={() => { toggleWishlist({ id: p.id, name: p.name, price: p.price, image: p.thumbnail_url, weightKg: p.weight_kg }); setWishTick((t)=>t+1); }}
                className={`absolute top-2 right-2 text-sm px-2 py-1 rounded bg-white/80 border hover:bg-white ${isWishlisted(p.id) ? 'text-red-500' : ''}`}
              >
                {isWishlisted(p.id) ? '♥' : '♡'}
              </button>
              <div className="aspect-video bg-gray-100 rounded-lg mb-3 pointer-events-none" style={{ backgroundImage: `url(${p.thumbnail_url || ""})`, backgroundSize: 'cover' }} />
              <div className="text-xs text-gray-600 text-center">{p.condition || 'Refurbished'}</div>
              <div className="font-medium truncate text-center" title={p.name}>{p.name}</div>
              <div className="text-[var(--primary)] font-semibold text-center">₹{p.price}</div>
              <div className="mt-2 flex flex-col sm:flex-row gap-2 text-xs sm:text-sm relative z-10">
                <Link href={`/products/${toProductSlug(p.name, p.id)}`} className="px-3 py-2 border rounded-md text-center flex-1">View</Link>
                <button
                  className="px-3 py-2 bg-[var(--primary)] text-white rounded-md flex-1"
                  onClick={() => handleAddToCart(p)}
                >
                  Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Offer strip */}
      <section className="bg-[var(--primary)] text-white text-center py-6">
        <div className="container mx-auto px-4">
          <div className="text-lg md:text-xl font-semibold">Limited Time Offer</div>
          <div className="opacity-95">Get 20% off on signup — <Link href="/register" className="underline">Register now</Link></div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-4 hk-section-gap">
        <h3 className="hk-section-title mb-8">What <span className="hk-underline">Customers</span> Say</h3>
        <div className="grid md:grid-cols-3 gap-6 text-sm">
          {[
            { name: 'Rohan S.', role: 'IT Manager, InfraCo', quote: 'Great value and fast delivery. The refurbished NVRs were as good as new and our rollout stayed on schedule.', rating: 5 },
            { name: 'Priya K.', role: 'Procurement Lead, EduTech', quote: 'Quality-checked devices with transparent pricing. Excellent pre- and post-sales support from the team.', rating: 5 },
            { name: 'Amit V.', role: 'Systems Integrator', quote: 'Professional experience end-to-end — quick quotes, reliable logistics, and responsive support.', rating: 4 },
          ].map((t, i) => (
            <div key={i} className="hk-card hk-hover-3d p-6 text-left min-h-[180px]" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
              <div className="flex items-center gap-1 text-[var(--primary)] mb-2" aria-label={`${t.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className={`w-4 h-4 ${idx < t.rating ? '' : 'opacity-30'}`} fill={idx < t.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <div className="text-gray-700 italic mb-3">“{t.quote}”</div>
              <div className="font-medium">{t.name}</div>
              <div className="text-xs text-gray-600">{t.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-gray-50 hk-section-gap">
        <div className="container mx-auto px-4">
          <h3 className="hk-section-title mb-6"><span className="hk-underline">FAQs</span></h3>
          <FaqList
            items={[
              { q: 'What is refurbished IT and ELV equipment?', a: 'Refurbished IT and ELV equipment are pre-owned devices like laptops, servers, CCTV cameras, and networking components that are fully tested, repaired, and certified to work like new at a lower cost.' },
              { q: 'Why should I buy refurbished IT equipment instead of new?', a: 'Refurbished IT products save you 30–70% compared to new ones, come with warranty support, and promote eco-friendly practices by reducing e-waste.' },
              { q: 'Do refurbished products come with a warranty?', a: 'Yes, all our refurbished IT and ELV products are backed by warranty for complete peace of mind.' },
              { q: 'Are your refurbished products tested before sale?', a: 'Absolutely. Every laptop, server, CCTV, or networking item is quality-checked, repaired if needed, and certified by experts before being listed for sale.' },
              { q: 'Do you deliver refurbished IT equipment outside India?', a: 'Yes, we deliver PAN India, UAE, and across other Tier-2 & Tier-3 Asian countries.' },
              { q: 'Can businesses and individuals both purchase from you?', a: 'Yes, we cater to individuals, corporates, schools, startups, and government organizations.' },
              { q: 'Do you offer bulk orders for refurbished IT and ELV products?', a: 'Yes, bulk buyers and resellers get special pricing, dedicated account management, and doorstep delivery.' },
              { q: 'What payment options do you provide?', a: 'We accept secure online payments, bank transfers, and other trusted methods suitable for both individuals and businesses.' },
              { q: 'How do I know if a refurbished product is right for my needs?', a: 'Our website provides detailed product specifications, comparisons, and support so you can choose the best refurbished equipment for your requirements.' },
              { q: 'Why should I trust your platform for refurbished IT equipment?', a: 'Because we provide transparent pricing, warranty-backed products, fast delivery, bulk order support, and customer service across Asia.' },
            ]}
          />
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-12 text-center">
        <h3 className="hk-section-title mb-3">Ready to get started?</h3>
        <p className="text-gray-600 mb-6 px-4">Shop refurbished ELV & IT equipment today.</p>
        <Link href="/products" className="bg-[var(--primary)] text-white px-8 py-3 rounded-md inline-block hover:bg-blue-700 transition-colors">Browse products</Link>
      </section>
    </div>
  );
}
