export async function GET() {
  const SITE_BASE = process.env.NEXT_PUBLIC_SITE_BASE || 'https://hornetkart.com';
  const body = `User-agent: *\nAllow: /\nSitemap: ${SITE_BASE}/sitemap.xml\n`;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
