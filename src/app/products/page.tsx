"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "../../lib/api";
import QuickLinksBar from "../../components/QuickLinksBar";
import Link from "next/link";
import { addItem } from "../../lib/cart";
import { toProductSlug, slugify } from "../../lib/slug";
import { toggleWishlist, isWishlisted } from "../../lib/wishlist";
import FaqList from "../../components/FaqList";
export const dynamic = 'force-dynamic';

type Product = { id: number; name: string; price: number; compare_at_price?: number; condition?: string; thumbnail_url?: string; stock?: number; weight_kg?: number };
type Brand = { id: number; name: string };

function normalizeUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  if (/^https?:\/\//i.test(u)) return u;
  const base = (api.defaults.baseURL || '').replace(/\/$/, '');
  const path = String(u).replace(/^\/+/, '');
  return `${base}/${path}`;
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" /></div>}>
      <ProductsContent />
    </Suspense>
  );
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

function ProductsContent() {
  const router = useRouter();
  const sp = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [wishTick, setWishTick] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  // Brands for mapping text -> id
  const [brands, setBrands] = useState<Brand[]>([]);
  // Pending (UI) filter state lives separately below. Active filters are URL-driven.
  // Local (pending) filter state for Apply action
  const [pMinPrice, setPMinPrice] = useState(sp.get("min_price") || "");
  const [pMaxPrice, setPMaxPrice] = useState(sp.get("max_price") || "");
  const [pBrandText, setPBrandText] = useState("");
  const [pInStock, setPInStock] = useState(sp.get("in_stock") === "1");
  const [pMinRating, setPMinRating] = useState(sp.get("min_rating") || "");
  const [pConditions, setPConditions] = useState<string[]>([]);
  const [pCategory, setPCategory] = useState(sp.get("category") || "");
  const [pSort, setPSort] = useState(sp.get("sort") || "");

  // Filters derived from URL (active)
  const q = sp.get("search") || sp.get("q") || "";
  const category = sp.get("category") || "";
  const sort = sp.get("sort") || "";
  const minPrice = sp.get("min_price") || "";
  const maxPrice = sp.get("max_price") || "";
  const brandId = sp.get("brand_id") || "";
  const minRating = sp.get("min_rating") || "";
  const inStockOnly = sp.get("in_stock") === "1";
  const conditionsParam = sp.getAll("condition");
  const conditions = conditionsParam.length ? conditionsParam : [];

  const currentParams = useMemo(() => ({
    page,
    limit: 12,
    q: q || undefined,
    search: q || undefined,
    category: category || undefined,
    min_price: minPrice || undefined,
    max_price: maxPrice || undefined,
    condition: conditions.length ? conditions[conditions.length - 1] : undefined,
    sort: sort || undefined,
    in_stock: inStockOnly ? 1 : undefined,
    brand_id: brandId || undefined,
    min_rating: minRating || undefined,
  }), [page, q, category, minPrice, maxPrice, conditions, sort, inStockOnly, brandId, minRating]);

  const fetchProducts = async (append = false) => {
    setLoading(true);
    try {
      const res = await api.get("/products", { params: currentParams });
      const raw = Array.isArray((res.data as any)?.products) ? (res.data as any).products : [];
      const list: Product[] = raw.map((p: any) => ({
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
        stock: typeof p.stock === 'number' ? p.stock : (typeof p.quantity === 'number' ? p.quantity : undefined),
        weight_kg: ((): number | undefined => {
          const w = p.weight_kg ?? p.weightKg ?? p.weight;
          const n = w != null ? Number(w) : NaN;
          return isNaN(n) ? undefined : n;
        })(),
      }));
      setProducts((prev) => (append ? [...prev, ...list] : list));
      // determine if more pages are available by comparing with page size (12)
      setHasMore(Array.isArray(list) && list.length === (currentParams as any).limit);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    // If category is selected, navigate to category page
    if (pCategory) {
      router.push(`/category/${slugify(pCategory)}`, { scroll: false });
      return;
    }
    const url = new URL(window.location.href);
    const setOrDel = (k: string, v?: string) => {
      if (v && v !== "") url.searchParams.set(k, v); else url.searchParams.delete(k);
    };
    setOrDel("min_price", pMinPrice);
    setOrDel("max_price", pMaxPrice);
    // Map brand text to id
    const match = brands.find(b => b.name.toLowerCase() === pBrandText.trim().toLowerCase());
    if (match) setOrDel("brand_id", String(match.id)); else url.searchParams.delete("brand_id");
    setOrDel("min_rating", pMinRating);
    setOrDel("sort", pSort);
    // Backend expects a single 'condition' value; pick the last selected if multiple
    url.searchParams.delete("condition");
    if (pConditions.length > 0) {
      const one = pConditions[pConditions.length - 1];
      setOrDel("condition", one);
    }
    // Backend does not support 'in_stock' filter; skip sending it
    url.searchParams.delete("page");
    router.push(url.pathname + "?" + url.searchParams.toString(), { scroll: false });
  };

  const clearFilters = () => {
    setPMinPrice(""); setPMaxPrice(""); setPBrandText(""); setPInStock(false); setPMinRating(""); setPConditions([]); setPCategory(""); setPSort("");
    const url = new URL(window.location.href);
    ["min_price","max_price","brand","brand_id","min_rating","sort","in_stock","category","condition","page"].forEach((k)=>url.searchParams.delete(k));
    router.push(url.pathname + "?" + url.searchParams.toString(), { scroll: false });
  };

  // keep pending state in sync when URL changes
  useEffect(() => {
    setPMinPrice(minPrice);
    setPMaxPrice(maxPrice);
    // Sync brand text from active brand_id
    const activeBrand = brands.find(b => String(b.id) === String(brandId));
    setPBrandText(activeBrand?.name || "");
    setPInStock(inStockOnly);
    setPMinRating(minRating);
    // Store as single-selection array for UI consistency
    setPConditions(conditions.length ? [conditions[conditions.length - 1]] : []);
    setPCategory(category);
    setPSort(sort);
  }, [minPrice, maxPrice, brandId, inStockOnly, minRating, conditionsParam.join(","), category, sort, brands.map(b=>b.id).join(",")]);

  // Load brands once
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/brands');
        const list = Array.isArray((res.data as any)?.brands) ? (res.data as any).brands : (Array.isArray(res.data) ? res.data : []);
        const mapped: Brand[] = list.map((b: any) => ({ id: Number(b.id ?? b.brand_id ?? b.ID ?? 0), name: String(b.name ?? b.brand_name ?? '').trim() })).filter(b => b.id && b.name);
        setBrands(mapped);
      } catch (e) { console.error('Failed to load brands', e); }
    })();
  }, []);

  // Fetch when URL filters change; reset to first page
  useEffect(() => {
    setPage(1);
    fetchProducts(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, minPrice, maxPrice, brandId, minRating, inStockOnly, conditionsParam.join(","), sort]);

  const updateParam = (key: string, value?: string | string[]) => {
    const url = new URL(window.location.href);
    if (Array.isArray(value)) {
      url.searchParams.delete(key);
      value.forEach((v) => v && url.searchParams.append(key, v));
    } else {
      if (value && value !== "") url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    // Reset page when filters change
    url.searchParams.delete("page");
    router.push(url.pathname + "?" + url.searchParams.toString(), { scroll: false });
  };

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" /></div>}>
    <div>
      {/* Hero */}
      <section className="relative z-0 overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95 pointer-events-none" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-2">All Products</h1>
          <p className="hk-subheading max-w-2xl mx-auto">Browse our catalog of refurbished ELV & IT equipment.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <div className="container mx-auto px-4 py-8 relative z-[70]">
        
        {/* Mobile Filter Toggle Button */}
        <div className="md:hidden mb-4">
          <button 
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm"
          >
            <span className="font-medium text-gray-700">Filters & Sort</span>
            <svg 
              className={`w-5 h-5 text-gray-500 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6">
          {/* Filters */}
          <aside className={`space-y-4 ${showMobileFilters ? 'block' : 'hidden md:block'} ${showMobileFilters ? 'bg-white border border-gray-200 rounded-lg p-4 shadow-sm' : ''}`}>
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Price</h4>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  className="border rounded px-2 py-1 w-full text-sm"
                  value={pMinPrice}
                  onChange={(e) => setPMinPrice(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max"
                  className="border rounded px-2 py-1 w-full text-sm"
                  value={pMaxPrice}
                  onChange={(e) => setPMaxPrice(e.target.value)}
                />
              </div>
            </div>
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Brand</h4>
              <input
                className="border rounded px-2 py-2 w-full text-sm"
                placeholder="Type brand name"
                value={pBrandText}
                onChange={(e)=>{ setPBrandText(e.target.value); }}
                list="brand-suggestions"
              />
              <datalist id="brand-suggestions">
                {brands.map(b => (
                  <option key={b.id} value={b.name} />
                ))}
              </datalist>
            </div>
            
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Category</h4>
              <select
                className="border rounded px-2 py-2 w-full text-sm"
                value={pCategory}
                onChange={(e) => { setPCategory(e.target.value); }}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Sort by</h4>
              <select
                className="border rounded px-2 py-2 w-full text-sm"
                value={pSort}
                onChange={(e) => setPSort(e.target.value)}
              >
                <option value="">Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
            
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Condition</h4>
              <div className="space-y-2 text-sm">
                {(["Refurbished", "Used", "New"] as const).map((c) => {
                  const active = pConditions.includes(c);
                  return (
                    <label key={c} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={(e) => {
                          const next = new Set(pConditions);
                          if (e.target.checked) next.add(c); else next.delete(c);
                          setPConditions(Array.from(next));
                        }}
                      />
                      {c}
                    </label>
                  );
                })}
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Availability</h4>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={pInStock}
                  onChange={(e)=>{ setPInStock(e.target.checked); }}
                />
                In stock only
              </label>
            </div>
            
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Minimum Rating</h4>
              <select
                className="border rounded px-2 py-2 w-full text-sm"
                value={pMinRating}
                onChange={(e)=>{ setPMinRating(e.target.value); }}
              >
                <option value="">Any</option>
                <option value="3">3★ & up</option>
                <option value="4">4★ & up</option>
                <option value="4.5">4.5★ & up</option>
              </select>
            </div>
            
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => {
                  applyFilters();
                  setShowMobileFilters(false);
                }} 
                className="flex-1 px-4 py-2 rounded-md bg-[var(--primary)] text-white text-sm"
              >
                Apply Filters
              </button>
              <button 
                onClick={() => {
                  clearFilters();
                  setShowMobileFilters(false);
                }} 
                className="flex-1 px-4 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] border border-[#cfe2f8] text-sm"
              >
                Clear
              </button>
            </div>
          </aside>

          {/* Grid */}
          <section className="relative pointer-events-auto isolate">
            <h1 className="hk-section-title mb-6">All <span className="hk-underline">Products</span></h1>
            <form
              onSubmit={(e)=>{e.preventDefault(); const f=e.currentTarget as HTMLFormElement; const v=(f.elements.namedItem('q') as HTMLInputElement).value; updateParam('search', v)}}
              className="mb-6 flex gap-2"
            >
              <input name="q" defaultValue={q} placeholder="Search products..." className="border rounded-md px-3 py-2 w-full text-sm" />
              <button className="px-4 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] text-sm whitespace-nowrap">Search</button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.length === 0 ? (
                <div className="col-span-full text-center text-gray-600 py-12">No products found.</div>
              ) : (
                products.map((p) => (
                  <div key={p.id} className="border rounded-xl p-3 relative bg-white isolate">
                    <button
                      aria-label="Toggle wishlist"
                      onClick={() => { toggleWishlist({ id: p.id, name: p.name, price: p.price, image: p.thumbnail_url, weightKg: p.weight_kg }); setWishTick(t=>t+1); }}
                      className={`absolute top-2 right-2 text-sm px-2 py-1 rounded border bg-[#e6f0fb]/90 hover:bg-[var(--primary)] hover:text-white cursor-pointer border-[#cfe2f8] ${isWishlisted(p.id) ? 'text-red-500' : ''}`}
                    >
                      {isWishlisted(p.id) ? '♥' : '♡'}
                    </button>
                    <div className="aspect-video bg-gray-100 rounded-lg mb-3 pointer-events-none relative" style={{ backgroundImage: p?.thumbnail_url ? `url(${p.thumbnail_url})` : undefined, backgroundSize: 'cover' }}>
                      <span className={`absolute top-2 left-2 text-[10px] px-2 py-1 rounded ${p.stock && p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {p.stock && p.stock > 0 ? 'In stock' : 'Out of stock'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 text-center">{p.condition || 'Refurbished'}</div>
                    <div className="font-medium truncate text-center" title={p.name}>{p.name}</div>
                    <div className="text-[var(--primary)] font-semibold text-center">₹{p.price.toLocaleString('en-IN')}</div>
                    {p.compare_at_price && p.compare_at_price > p.price && (
                      <div className="text-center text-xs text-gray-600">
                        <span className="line-through mr-1">₹{p.compare_at_price.toLocaleString('en-IN')}</span>
                        <span className="text-green-700 font-semibold">
                          {Math.round(((p.compare_at_price - p.price) / p.compare_at_price) * 100)}% off
                        </span>
                      </div>
                    )}
                    <div className="mt-2 flex flex-col sm:flex-row gap-2 text-xs">
                      <Link href={`/products/${toProductSlug(p.name, p.id)}`} className="px-3 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] flex-1 text-center cursor-pointer">View</Link>
                      <button
                        className="px-3 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] flex-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => { if (p.stock && p.stock > 0) { addItem({ id: p.id, name: p.name, price: p.price, qty: 1, image: p.thumbnail_url, weightKg: p.weight_kg }); alert('Added to cart'); } }}
                        disabled={!(p.stock && p.stock > 0)}
                        aria-disabled={!(p.stock && p.stock > 0)}
                      >
                        {p.stock && p.stock > 0 ? 'Add to cart' : 'Out of stock'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="text-center my-8 relative z-0">
              <button
                disabled={loading || !hasMore}
                onClick={async () => {
                  setLoading(true);
                  try {
                    let nextPage = page + 1;
                    while (true) {
                      const res = await api.get("/products", { params: { ...currentParams, page: nextPage } });
                      const raw = Array.isArray((res.data as any)?.products) ? (res.data as any).products : [];
                      const list: Product[] = raw.map((p: any) => ({
                        id: p.id,
                        name: p.name,
                        price: Number(p.base_price ?? p.price ?? 0),
                        compare_at_price: (() => {
                          const cap = p.compare_at_price ?? p.mrp ?? p.list_price;
                          const num = cap != null ? Number(cap) : NaN;
                          return isNaN(num) ? undefined : num;
                        })(),
                        condition: p.product_condition ?? p.condition,
                        thumbnail_url: normalizeUrl(p.main_image ?? p.thumbnail_url),
                        stock: typeof p.stock === 'number' ? p.stock : (typeof p.quantity === 'number' ? p.quantity : undefined),
                        weight_kg: (() => {
                          const w = p.weight_kg ?? p.weightKg ?? p.weight;
                          const n = w != null ? Number(w) : NaN;
                          return isNaN(n) ? undefined : n;
                        })(),
                      }));
                      if (!Array.isArray(list) || list.length === 0) { setHasMore(false); break; }
                      setProducts((prev) => [...prev, ...list]);
                      nextPage += 1;
                      if (list.length < (currentParams as any).limit) { setHasMore(false); break; }
                    }
                    setPage(nextPage - 1);
                  } catch (e) { console.error(e); } finally { setLoading(false); }
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-md bg-[var(--primary)] text-white cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Show all'}
              </button>
            </div>

        {/* Offer section */}
        <div className="mt-12 bg-[var(--primary)] text-white rounded-xl p-6 text-center">
          <div className="text-lg md:text-xl font-semibold">Limited Time Offer</div>
          <div className="opacity-95">Get 20% off on signup — <Link href="/register" className="underline">Register now</Link></div>
        </div>

        {/* Why HornetKart */}
        <section className="container mx-auto px-4 hk-section-gap">
          <h3 className="hk-section-title mb-6 text-center">Why <span className="hk-underline">HornetKart</span>?</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {[
              ['Quality Assured', 'Every item tested and certified.'],
              ['Best Value', 'Save more with refurbished equipment.'],
              ['Expert Support', 'We help you choose the right product.'],
            ].map(([h,d]) => (
              <div key={h} className="hk-card hk-hover-3d p-4 text-center">
                <div className="hk-card-title mb-1">{h}</div>
                <div className="text-gray-600">{d}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="hk-section-gap" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
          <div className="container mx-auto px-4">
            <h3 className="hk-section-title mb-6 text-center"><span className="hk-underline">FAQs</span></h3>
            <FaqList
              items={[
                { q: 'What type of refurbished IT and ELV equipment do you sell?', a: 'We provide a wide range of refurbished products including laptops, desktops, servers, CCTV systems, networking gear, fire alarms, VoIP devices, and more.' },
                { q: 'Are refurbished products tested before listing?', a: 'Yes, each item goes through strict testing, repair, and certification to ensure reliability and performance.' },
                { q: 'Do your refurbished devices come with warranty?', a: 'All products include a warranty for peace of mind and hassle-free ownership.' },
                { q: 'Can I get discounts on bulk orders?', a: 'Yes, we offer wholesale pricing for bulk purchases across all product ranges.' },
                { q: 'Are branded products like Dell, HP, Cisco, and Hikvision available?', a: 'Yes, we stock leading brands, refurbished to meet high performance and safety standards.' },
                { q: 'Do you provide original accessories with your equipment?', a: 'Where available, we include original accessories. If not, compatible high-quality alternatives are provided.' },
                { q: 'Can I request a specific product that is not listed?', a: 'Yes, you can raise a request, and we will try to source it from our refurbish network.' },
                { q: 'Do you ship refurbished products internationally?', a: 'Yes, we deliver PAN India, UAE, Asia, and Tier-2 & Tier-3 countries.' },
                { q: 'What if the equipment I purchased has an issue?', a: 'Our return and warranty policies cover any defects — you’ll get a replacement or service support.' },
                { q: 'Why should businesses choose refurbished over new equipment?', a: 'Refurbished equipment reduces setup costs by up to 70% while maintaining strong performance and durability.' },
              ]}
            />
          </div>
        </section>
          </section>
        </div>
      </div>
    </div>
    </Suspense>
  );
}
