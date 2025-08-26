import { getAllSlugs } from '../../data/seo-keywords';

const SITE_BASE = process.env.NEXT_PUBLIC_SITE_BASE || 'https://hornetkart.com';
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost/hkrefurbished/backend/public';

async function fetchAllCategories(): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/categories`, { next: { revalidate: 3600 } });
    const json = await res.json().catch(() => ({}));
    const list = (json?.data ?? json ?? []) as any[];
    // Accept both flat arrays or paginated {categories}
    const items = Array.isArray(list) ? list : (Array.isArray(json?.categories) ? json.categories : []);
    return items
      .map((c: any) => c?.slug)
      .filter((s: any) => typeof s === 'string' && s.length > 0);
  } catch {
    return [];
  }
}

async function fetchAllProductSlugs(limitPerPage = 200): Promise<string[]> {
  const slugs: string[] = [];
  let page = 1;
  try {
    // Page through products until we cover all
    for (let i = 0; i < 50; i++) { // hard cap 50 pages safeguard
      const url = `${API_BASE}/products?page=${page}&limit=${limitPerPage}&is_active=1`;
      const res = await fetch(url, { next: { revalidate: 3600 } });
      const json = await res.json().catch(() => ({}));
      const products = Array.isArray(json?.products) ? json.products : [];
      for (const p of products) {
        if (typeof p?.slug === 'string' && p.slug) slugs.push(p.slug);
      }
      const pages = Number(json?.pagination?.pages ?? 0) || (products.length < limitPerPage ? page : page + 1);
      if (page >= pages || products.length === 0) break;
      page += 1;
    }
  } catch {
    // ignore and return what we have
  }
  return slugs;
}

export async function GET() {
  const currentDate = new Date().toISOString();

  // Static pages
  const staticPages = [
    { url: '', priority: '1.0', changefreq: 'daily' },
    { url: '/about', priority: '0.8', changefreq: 'monthly' },
    { url: '/contact', priority: '0.8', changefreq: 'monthly' },
    { url: '/products', priority: '0.9', changefreq: 'daily' },
    { url: '/categories', priority: '0.9', changefreq: 'daily' },
    { url: '/bulk-orders', priority: '0.7', changefreq: 'monthly' },
    { url: '/we-repair', priority: '0.7', changefreq: 'monthly' },
    { url: '/sell-to-us', priority: '0.7', changefreq: 'monthly' },
    { url: '/cart', priority: '0.5', changefreq: 'never' },
    { url: '/checkout', priority: '0.5', changefreq: 'never' },
    { url: '/legal/privacy', priority: '0.3', changefreq: 'yearly' },
    { url: '/legal/terms', priority: '0.3', changefreq: 'yearly' },
    { url: '/legal/refund', priority: '0.3', changefreq: 'yearly' },
    { url: '/legal/disclaimer', priority: '0.3', changefreq: 'yearly' }
  ];

  // SEO keyword slugs (static content pages)
  const seoSlugs = getAllSlugs();

  // Dynamic category and product pages
  const [categorySlugs, productSlugs] = await Promise.all([
    fetchAllCategories(),
    fetchAllProductSlugs(),
  ]);

  // Generate sitemap XML
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${staticPages.map(page => `  <url>
    <loc>${SITE_BASE}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
${seoSlugs.map(slug => `  <url>
    <loc>${SITE_BASE}/${slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
${categorySlugs.map(slug => `  <url>
    <loc>${SITE_BASE}/category/${slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
${productSlugs.map(slug => `  <url>
    <loc>${SITE_BASE}/products/${slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600'
    }
  });
}
