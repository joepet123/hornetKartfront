"use client";
import Link from "next/link";
import QuickLinksBar from "../../components/QuickLinksBar";
import { slugify } from "../../lib/slug";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import FaqList from "../../components/FaqList";

type Category = { id: number; name: string; slug?: string; image_url?: string | null };

function normalizeUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  if (/^https?:\/\//i.test(u)) return u;
  let base = (api.defaults.baseURL || '').replace(/\/$/, '');
  let path = String(u).trim().replace(/^\/+/, '');
  if (/\/public$/i.test(base) && /^public\//i.test(path)) {
    path = path.replace(/^public\//i, '');
  }
  return `${base}/${path}`;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const FALLBACK_NAMES = useMemo(() => [
    'CCTV Surveillance',
    'Fire Alarm Systems',
    'Access Control Barriers',
    'Networking Components',
    'AV Conferencing',
    'PA Systems',
    'Servers & UPS',
    'Spare Parts',
    'Used Laptops & Desktops',
    'Intercoms',
    'IP PBX & VOIP',
    'Cables & Accessories',
  ], []);

  // Merge API categories with fallback names to ensure at least 12 cards
  const filledCategories = useMemo(() => {
    const have = new Set((categories || []).map(c => (c.slug || slugify(c.name)).toLowerCase()));
    const extras = FALLBACK_NAMES
      .filter(n => !have.has(slugify(n).toLowerCase()))
      .slice(0, Math.max(0, 12 - categories.length))
      .map((name, i) => ({ id: -(i+1), name, slug: slugify(name), image_url: undefined as string | undefined }));
    return [...categories, ...extras].slice(0, 12);
  }, [categories, FALLBACK_NAMES]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/categories', { params: { is_active: 1, limit: 1000 } });
        const list = Array.isArray((res.data as any)?.categories)
          ? (res.data as any).categories
          : (Array.isArray((res.data as any)?.data) ? (res.data as any).data : (Array.isArray(res.data) ? res.data : []));
        const mapped: Category[] = list.map((c: any) => ({
          id: Number(c.id),
          name: String(c.name),
          slug: c.slug ? String(c.slug) : undefined,
          image_url: c.image_url ? String(c.image_url) : undefined,
        })).filter(c => c.id && c.name);
        setCategories(mapped);
      } catch (e) {
        console.error('Failed to load categories', e);
      }
    })();
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-2">Browse Categories</h1>
          <p className="opacity-95 text-sm md:text-base max-w-2xl mx-auto">Find refurbished ELV & IT products by category on HornetKart.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <section className="container mx-auto px-4 hk-section-gap">
        <div className="mb-6 text-center">
          <h2 className="hk-section-title">Shop by <span className="hk-underline">Category</span></h2>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(filledCategories.length ? filledCategories : []).map((c) => {
            const slug = c.slug || slugify(c.name);
            const fileSlug = slugify(c.name); // ensure filename aligns with how images are named on disk
            const primary = normalizeUrl(c.image_url);
            const fallback1 = normalizeUrl(`uploads/categories/${fileSlug}.webp`);
            const fallback2 = normalizeUrl(`public/uploads/categories/${fileSlug}.webp`);
            const candidates = [fallback1, primary, fallback2].filter((v, i, a) => !!v && a.indexOf(v) === i) as string[];
            return (
              <Link key={c.id} href={`/category/${slug}`} className="group hk-card hk-hover-3d p-5">
                <div className="aspect-video rounded-lg overflow-hidden mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={candidates[0] || ''}
                    alt={c.name}
                    className="w-full h-full object-cover"
                    data-idx={0}
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      const idx = parseInt(img.getAttribute('data-idx') || '0', 10);
                      const next = candidates[idx + 1];
                      if (next) {
                        img.src = next;
                        img.setAttribute('data-idx', String(idx + 1));
                        return;
                      }
                      img.style.display = 'none';
                      const parent = img.parentElement; if (parent) parent.appendChild(Object.assign(document.createElement('div'), { className: 'w-full h-full bg-gradient-to-br from-gray-100 to-gray-200' }));
                    }}
                  />
                </div>
                <div className="font-medium group-hover:text-[var(--primary)]">{c.name}</div>
              </Link>
            );
          })}
          {filledCategories.length === 0 && (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="hk-card hk-hover-3d p-5 animate-pulse">
                <div className="aspect-video rounded-lg overflow-hidden mb-3 bg-gray-100" />
                <div className="h-4 bg-gray-100 rounded w-2/3" />
              </div>
            ))
          )}
        </div>
      </section>

      {/* Why HornetKart */}
      <section className="bg-gray-50 hk-section-gap">
        <div className="container mx-auto px-4">
          <h3 className="hk-section-title mb-6">Why <span className="hk-underline">HornetKart?</span></h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {[
              ['Certified Quality', 'Each product goes through rigorous testing and grading.'],
              ['Better Value', 'Save significantly with high-quality refurbished gear.'],
              ['Reliable Support', 'Expert guidance before and after purchase.'],
            ].map(([h, d]) => (
              <div key={h} className="hk-card hk-hover-3d p-5 text-center">
                <div className="hk-card-title mb-1">{h}</div>
                <div className="text-gray-600">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO content */}
      <section className="container mx-auto px-4 hk-section-gap">
        <h3 className="hk-section-title mb-3 text-center">About <span className="hk-underline">Refurbished</span> Categories</h3>
        <div className="max-w-4xl mx-auto text-sm text-gray-700 space-y-3 text-center">
          <p>
            HornetKart curates refurbished ELV and IT equipment across categories like CCTV & Surveillance, Fire Alarm Systems,
            Access Control, Networking, AV, and more. Every unit is tested, graded, and backed by warranty so you can deploy with confidence.
          </p>
          <p>
            Whether you are upgrading infrastructure or expanding capacity, our category pages help you quickly discover the right products —
            with transparent specs, fair pricing, and PAN-India delivery.
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section className="hk-section-gap" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
        <div className="container mx-auto px-4">
          <h3 className="hk-section-title mb-6"><span className="hk-underline">FAQs</span></h3>
          <FaqList
            items={[
              { q: 'What product sections are available on your website?', a: 'We cover IT and ELV solutions such as CCTV surveillance, fire alarms, networking gear, servers, desktops, laptops, VoIP, AV conferencing, and more.' },
              { q: 'How do I know which equipment suits my requirements?', a: 'Each section has detailed descriptions and filters to help you select the right device for your project or business.' },
              { q: 'Do you support bundled solutions, like office IT setups?', a: 'Yes, you can combine servers, networking, desktops, and accessories into one tailored package.' },
              { q: 'Is warranty available on all product ranges?', a: 'Yes, every section — from laptops to CCTV systems — comes with warranty coverage.' },
              { q: 'Do you update stock regularly?', a: 'Yes, our inventory is refreshed frequently to include the latest refurbished equipment available in the market.' },
              { q: 'Can I order in bulk from different sections at once?', a: 'Yes, you can place mixed bulk orders covering laptops, servers, networking, and more.' },
              { q: 'Are these solutions suitable for small businesses and startups?', a: 'Absolutely, refurbished equipment helps SMEs, schools, and startups build IT and ELV infrastructure affordably.' },
              { q: 'Do you provide after-sales support for technical systems like CCTV or Fire Alarms?', a: 'Yes, technical assistance and installation support are available for certain equipment.' },
              { q: 'Are spare parts also available?', a: 'Yes, we provide spare parts for most systems so you can maintain and extend equipment life.' },
              { q: 'Which brands are included in your product ranges?', a: 'We deal in trusted brands such as HP, Dell, Lenovo, Cisco, Honeywell, Hikvision, Polycom, and more.' },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
