import type { Metadata } from "next";

function titleCaseFromSlug(slug: string): string {
  if (!slug) return "";
  return decodeURIComponent(slug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function normalizeDisplayTitle(raw: string): string {
  if (!raw) return raw;
  let t = raw;
  t = t.replace(/\bCctv\b/gi, 'CCTV');
  t = t.replace(/\bUps\b/gi, 'UPS');
  t = t.replace(/\bIp\b/gi, 'IP');
  t = t.replace(/\bPbx\b/gi, 'PBX');
  t = t.replace(/\bVoip\b/gi, 'VoIP');
  t = t.replace(/\bAv\b/gi, 'AV');
  t = t.replace(/Servers\s+UPS/gi, 'Servers & UPS');
  t = t.replace(/Laptops\s+Desktops/gi, 'Laptops & Desktops');
  t = t.replace(/Cables\s+Accessories/gi, 'Cables & Accessories');
  t = t.replace(/IP\s*PBX/gi, 'IP-PBX');
  return t;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const titleRaw = titleCaseFromSlug(params.slug || "");
  const displayTitle = normalizeDisplayTitle(titleRaw);

  const title = `Buy Refurbished ${displayTitle} Online | HornetKart`;
  const description = `Shop refurbished ${displayTitle} at HornetKart — professionally tested, warranty-backed, and delivered PAN India & UAE. Save more without compromising on performance.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: `/category/${params.slug}`,
    },
  };
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
