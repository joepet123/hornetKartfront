"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import QuickLinksBar from "../../../components/QuickLinksBar";
import { api } from "../../../lib/api";
import { addItem } from "../../../lib/cart";
import { toggleWishlist, isWishlisted } from "../../../lib/wishlist";
import { toProductSlug } from "../../../lib/slug";
import FaqList from "../../../components/FaqList";

type Props = { params: { slug: string } };
type Product = { id: number; name: string; price: number; condition?: string; thumbnail_url?: string; weight_kg?: number };
type Category = { id: number; name: string; slug?: string };

function titleCaseFromSlug(slug: string): string {
  if (!slug) return "";
  return decodeURIComponent(slug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function normalizeDisplayTitle(raw: string): string {
  if (!raw) return raw;
  let t = raw;
  // Common acronyms
  t = t.replace(/\bCctv\b/gi, 'CCTV');
  t = t.replace(/\bUps\b/gi, 'UPS');
  t = t.replace(/\bIp\b/gi, 'IP');
  t = t.replace(/\bPbx\b/gi, 'PBX');
  t = t.replace(/\bVoip\b/gi, 'VoIP');
  t = t.replace(/\bAv\b/gi, 'AV');
  // Joiners
  t = t.replace(/Servers\s+UPS/gi, 'Servers & UPS');
  t = t.replace(/Laptops\s+Desktops/gi, 'Laptops & Desktops');
  t = t.replace(/Cables\s+Accessories/gi, 'Cables & Accessories');
  // Hyphenate IP PBX -> IP-PBX
  t = t.replace(/IP\s*PBX/gi, 'IP-PBX');
  return t;
}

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

export default function CategoryPage({ params }: Props) {
  const slug = params.slug;
  const title = useMemo(() => titleCaseFromSlug(slug), [slug]);
  const displayTitle = useMemo(() => normalizeDisplayTitle(title), [title]);
  const whyItems = useMemo((): Array<[string, string]> => {
    const s = (slug || '').toLowerCase();
    const has = (...parts: string[]) => parts.every(p => s.includes(p));
    if (has('cctv') || has('surveillance')) return [
      ['Crystal‑clear monitoring', 'HD/Full‑HD cameras tested for reliable 24/7 surveillance.'],
      ['Seamless DVR/NVR fit', 'Plug‑and‑play compatibility with common recorders.'],
      ['Outdoor‑ready builds', 'Weatherproof units with IR night vision included.'],
    ];
    if (has('fire') && has('alarm')) return [
      ['Compliance‑first', 'Panels, detectors and MCPs verified to safety norms.'],
      ['Easy retrofits', 'Works with many existing fire lines and PA triggers.'],
      ['Cost‑saving safety', 'Certified units at 40–60% less than new.'],
    ];
    if (has('access') && (has('control') || has('barrier'))) return [
      ['Pro‑grade security', 'Biometric/RFID readers restored and field‑tested.'],
      ['CCTV integration', 'Link access events with video evidence easily.'],
      ['Durable hardware', 'Turnstiles and barriers vetted for heavy use.'],
    ];
    if (has('pa') || has('public') || has('address')) return [
      ['Clear announcements', 'Mixers, amps and speakers calibrated for voice.'],
      ['Emergency‑ready', 'Interfaces with fire alarms for auto paging.'],
      ['Venue‑fit configs', 'Scaled solutions for schools to stadiums.'],
    ];
    if (has('intercom')) return [
      ['Secure entry', 'Audio/video intercoms restored for crisp calls.'],
      ['CCTV capable', 'Pairs with surveillance for better verification.'],
      ['Easy install', 'Retrofit‑friendly for apartments and offices.'],
    ];
    if (has('ip') && has('pbx') || has('ip-pbx') || has('voip')) return [
      ['Business‑grade calling', 'IP‑PBX and phones tuned for clear VoIP.'],
      ['CRM friendly', 'Models that support call logs and integrations.'],
      ['Scale on demand', 'Multi‑line, queue and IVR capable systems.'],
    ];
    if (has('av') && (has('conference') || has('conferencing'))) return [
      ['HD meetings', 'Cameras, speakerphones and hubs tested on Teams/Zoom.'],
      ['Hybrid ready', 'Wireless share and multi‑mic inputs supported.'],
      ['Budget efficient', 'Enterprise collaboration at 50–70% savings.'],
    ];
    if (has('network') || has('networking') || has('router') || has('switch')) return [
      ['Enterprise reliability', 'Routers/switches burn‑in tested for uptime.'],
      ['High throughput', 'Gigabit and multi‑gig capabilities verified.'],
      ['Cloud options', 'Selections with controller/cloud management.'],
    ];
    if (has('cable') || has('cables') || has('accessory') || has('accessories')) return [
      ['Tested for safety', 'Power/LAN/HDMI checked for continuity and load.'],
      ['Spec matched', 'CAT ratings and video bandwidth validated.'],
      ['Eco & value', 'Quality spares at smarter prices.'],
    ];
    if (has('laptop') || has('desktop') || has('pc')) return [
      ['Dependable performance', 'CPUs/RAM/SSD health diagnostics passed.'],
      ['Upgradeable', 'Options to expand memory and storage.'],
      ['Ready to deploy', 'Pre‑tested with clean OS and drivers.'],
    ];
    if (has('server') || has('ups')) return [
      ['Data‑center grade', 'Servers validated for virtualization loads.'],
      ['Power continuity', 'UPS with certified batteries and runtime tests.'],
      ['Lower TCO', 'Enterprise computing at near half the cost.'],
    ];
    if (has('spare') || has('parts') || has('ram') || has('ssd') || has('hdd') || has('motherboard') || has('gpu')) return [
      ['Certified spares', 'RAM, storage and boards stress‑tested.'],
      ['Rare parts', 'Sourcing help for discontinued components.'],
      ['Warranty backed', 'Coverage included for peace of mind.'],
    ];
    return [
      ['Quality assured', 'Every item inspected and certified.'],
      ['Better pricing', 'Refurbished value without compromise.'],
      ['Helpful support', 'Get guidance picking the right gear.'],
    ];
  }, [slug]);
  const faqItems = useMemo((): Array<{ q: string; a: string }> => {
    const s = (slug || '').toLowerCase();
    const includesAll = (parts: string[]) => parts.every((p) => s.includes(p));

    const CCTV = [
      { q: 'What are refurbished CCTV cameras, and how do they work?', a: 'Refurbished CCTV cameras are pre-owned security devices that have been tested, restored, and certified for reuse. They work like new and help you monitor your property at a lower cost.' },
      { q: 'Are refurbished CCTV cameras reliable for 24/7 monitoring?', a: 'Yes. They undergo strict quality checks, making them reliable for round-the-clock security in homes, offices, and warehouses.' },
      { q: 'Do refurbished CCTV cameras support remote monitoring?', a: 'Most refurbished IP cameras support remote access via mobile apps or PC so you can view live footage from anywhere.' },
      { q: 'Can refurbished CCTV cameras record in HD quality?', a: 'Absolutely. Many refurbished systems support HD and Full HD recording for clear, detailed video.' },
      { q: 'Are refurbished CCTV systems compatible with my existing DVR/NVR?', a: 'Yes. Cameras are tested for compatibility with standard DVR/NVR systems for easy installation.' },
      { q: 'Do refurbished CCTV cameras come with night vision?', a: 'Yes. Most models include infrared night vision for low-light recording.' },
      { q: 'Can refurbished CCTV cameras be used outdoors?', a: 'Yes. Many models are weatherproof (IP66/IP67) and suitable for outdoor use.' },
      { q: 'Is there a warranty on refurbished CCTV products?', a: 'Yes. All refurbished CCTV cameras and systems include a limited warranty.' },
      { q: 'Why buy refurbished CCTV cameras instead of new ones?', a: 'They are cost-effective, eco-friendly, and deliver similar functionality to new models.' },
      { q: 'Where can I buy refurbished CCTV systems in India/UAE?', a: 'Order on our website. We ship across India, UAE, and other regions.' },
    ];

    const FIRE = [
      { q: 'What are refurbished fire alarm systems?', a: 'Pre-owned units tested and restored to original working condition for reliable fire safety at a lower cost.' },
      { q: 'Are refurbished fire alarms safe to use?', a: 'Yes. They are thoroughly inspected and tested to meet safety standards before resale.' },
      { q: 'Do refurbished fire alarms meet compliance regulations?', a: 'Yes. Our refurbished fire alarms comply with standard fire safety norms.' },
      { q: 'Can refurbished fire alarm systems integrate with existing setups?', a: 'Yes. Most are compatible with standard fire control panels and integrate easily.' },
      { q: 'Are refurbished fire alarms suitable for commercial use?', a: 'Yes. They are widely used in offices, warehouses, schools, and residential buildings.' },
      { q: 'Do refurbished fire alarm systems come with warranty?', a: 'Yes. All refurbished fire safety systems include warranty coverage.' },
      { q: 'What types of refurbished fire alarms do you sell?', a: 'Smoke detectors, heat detectors, control panels, and manual call points.' },
      { q: 'Are refurbished fire alarms cost-effective?', a: 'Yes. Expect 40–60% savings compared to new units.' },
      { q: 'Can refurbished fire alarms connect with PA systems?', a: 'Yes. Many can be linked with PA systems for emergency announcements.' },
      { q: 'Where can I buy refurbished fire alarm systems online?', a: 'Purchase directly on our e-commerce website with fast delivery across India and UAE.' },
    ];

    const ACCESS = [
      { q: 'What are refurbished access control systems?', a: 'Pre-owned biometric readers, card systems, and barriers tested and restored for reuse.' },
      { q: 'Are refurbished access control systems secure?', a: 'Yes. They are fully functional and provide reliable entry-point security.' },
      { q: 'Do refurbished access systems support biometrics?', a: 'Yes. Many support fingerprint, facial recognition, and RFID-based access.' },
      { q: 'Are refurbished access barriers suitable for commercial properties?', a: 'Yes. Commonly used in offices, parking lots, and gated communities.' },
      { q: 'Do refurbished access systems integrate with CCTV?', a: 'Yes. They can be integrated with CCTV surveillance for enhanced security.' },
      { q: 'Are refurbished access barriers durable?', a: 'Yes. Units undergo strict testing to ensure durability and long-term use.' },
      { q: 'Do refurbished access systems support multi-user entry?', a: 'Yes. They can be configured for multiple users, ideal for businesses.' },
      { q: 'Can refurbished access systems be used in schools or hospitals?', a: 'Yes. Ideal for securing sensitive areas in schools, hospitals, and offices.' },
      { q: 'Do refurbished access control systems come with warranty?', a: 'Yes. All refurbished access equipment includes warranty coverage.' },
      { q: 'Where can I buy refurbished access control & barrier systems?', a: 'Purchase on our e-commerce platform with nationwide delivery.' },
    ];

    const PA = [
      { q: 'What is a refurbished PA system?', a: 'A pre-owned public address system tested, repaired, and restored to deliver clear, powerful audio for announcements and events.' },
      { q: 'Are refurbished PA systems reliable for large venues?', a: 'Yes. They are tested for performance and can cover small rooms to large auditoriums and outdoor events.' },
      { q: 'Do refurbished PA systems support wireless microphones?', a: 'Many refurbished PA systems support wireless microphones, ideal for schools, offices, and events.' },
      { q: 'Can refurbished PA systems be used in emergency situations?', a: 'Yes. PA systems are often integrated with fire alarms and security systems for emergency announcements.' },
      { q: 'Are refurbished PA systems cost-effective compared to new ones?', a: 'Absolutely. They offer similar functionality at nearly half the cost.' },
      { q: 'Do refurbished PA systems support background music?', a: 'Yes. Most PA systems allow playing background music along with announcements.' },
      { q: 'Can refurbished PA systems be installed in schools or hospitals?', a: 'Yes. Widely used in educational institutions, hospitals, offices, and malls.' },
      { q: 'Do refurbished PA systems come with warranty?', a: 'Yes. All refurbished PA systems are backed with a warranty.' },
      { q: 'Can refurbished PA systems be customized for my business?', a: 'Yes. We can configure systems according to your venue size and usage.' },
      { q: 'Where can I buy refurbished PA systems online?', a: 'Purchase directly on our website with delivery across India, UAE, and beyond.' },
    ];

    const INTERCOM = [
      { q: 'What are refurbished intercom systems?', a: 'Pre-owned communication devices restored to full working condition for secure two-way building communication.' },
      { q: 'Are refurbished intercom systems reliable for residential use?', a: 'Yes. They work like new and suit apartments, gated communities, and offices.' },
      { q: 'Do refurbished intercoms support video calling?', a: 'Yes. Many refurbished intercoms include video calling for secure communication.' },
      { q: 'Can refurbished intercoms be connected with CCTV systems?', a: 'Yes. Video intercoms can integrate with CCTV for enhanced monitoring.' },
      { q: 'Are refurbished intercoms easy to install?', a: 'Yes. Often plug-and-play or easily integrated into existing systems.' },
      { q: 'Do refurbished intercoms support multi-unit communication?', a: 'Yes. They can connect multiple units, ideal for offices and residential complexes.' },
      { q: 'Are refurbished intercom systems cost-effective?', a: 'Yes. Expect 40–60% savings compared to new models.' },
      { q: 'Do refurbished intercoms come with warranty?', a: 'Yes. All refurbished intercom systems include limited warranty coverage.' },
      { q: 'Can refurbished intercoms be used in schools and hospitals?', a: 'Yes. Ideal for secure communication in educational and healthcare facilities.' },
      { q: 'Where can I buy refurbished intercom systems online?', a: 'Order on our e-commerce platform with fast shipping across India and UAE.' },
    ];

    const IPPBX = [
      { q: 'What is a refurbished IP-PBX system?', a: 'A pre-owned business phone system that manages calls using VoIP technology, restored to full working condition.' },
      { q: 'Are refurbished IP-PBX systems suitable for offices?', a: 'Yes. Used by businesses of all sizes for professional communications at lower cost.' },
      { q: 'Do refurbished IP-PBX systems support VoIP calling?', a: 'Yes. They fully support VoIP calls over the internet.' },
      { q: 'Can refurbished IP-PBX systems integrate with CRM software?', a: 'Yes. Many solutions support CRM and call management integration.' },
      { q: 'Are refurbished VoIP phones reliable?', a: 'Yes. Tested for call clarity, durability, and performance before resale.' },
      { q: 'Do refurbished IP-PBX systems support multi-line calling?', a: 'Yes. They can handle multiple lines and simultaneous calls.' },
      { q: 'Are refurbished IP-PBX & VoIP systems cost-effective?', a: 'Absolutely. Enterprise capabilities at up to 50% less than new.' },
      { q: 'Do refurbished IP-PBX systems come with warranty?', a: 'Yes. All IP-PBX and VoIP devices include a limited warranty.' },
      { q: 'Can refurbished VoIP phones be used with cloud-based systems?', a: 'Yes. Compatible with most cloud-hosted PBX platforms.' },
      { q: 'Where can I buy refurbished IP-PBX and VoIP equipment online?', a: 'Buy on our website with delivery across India, UAE, and Tier-3 countries.' },
    ];

    const AVCONF = [
      { q: 'What are refurbished AV conferencing systems?', a: 'Pre-owned audio and video solutions restored to deliver high-quality virtual meetings at affordable prices.' },
      { q: 'Are refurbished conferencing systems reliable for business use?', a: 'Yes. Tested to ensure clear audio and HD video performance for professional meetings.' },
      { q: 'Do refurbished AV conferencing systems support Zoom and Teams?', a: 'Yes. Many are compatible with Zoom, Microsoft Teams, and Google Meet.' },
      { q: 'Can refurbished conferencing systems work with existing office equipment?', a: 'Yes. They integrate with existing projectors, displays, and sound systems.' },
      { q: 'Do refurbished AV conferencing systems support wireless connectivity?', a: 'Yes. Many support Wi‑Fi, Bluetooth, and wireless screen sharing.' },
      { q: 'Are refurbished conferencing solutions suitable for classrooms?', a: 'Yes. Widely used in e‑learning, training, and online classrooms.' },
      { q: 'Do refurbished conferencing systems come with warranty?', a: 'Yes. All refurbished conferencing devices include warranty for peace of mind.' },
      { q: 'How cost-effective are refurbished conferencing systems?', a: 'Save about 50–70% versus brand-new models.' },
      { q: 'Do refurbished solutions support multiple cameras and mics?', a: 'Yes. They support multiple inputs for better collaboration.' },
      { q: 'Where can I buy refurbished AV conferencing systems online?', a: 'Shop on our website with delivery in India, UAE, and Tier‑3 countries.' },
    ];

    const NETWORKING = [
      { q: 'What are refurbished networking components?', a: 'Routers, switches, firewalls, and Wi‑Fi devices restored to original performance.' },
      { q: 'Are refurbished networking devices reliable for businesses?', a: 'Yes. Tested for speed, connectivity, and reliability to handle enterprise workloads.' },
      { q: 'Do refurbished routers and switches support high-speed internet?', a: 'Yes. Most support gigabit and multi-gigabit speeds.' },
      { q: 'Are refurbished networking devices secure?', a: 'Yes. Updated with the latest firmware for maximum security.' },
      { q: 'Do refurbished networking devices support cloud management?', a: 'Many devices support cloud-based monitoring and control.' },
      { q: 'Are refurbished networking components cost-effective?', a: 'Yes. Save up to 60% compared to buying new equipment.' },
      { q: 'Do refurbished networking products come with warranty?', a: 'Yes. All networking components include a limited warranty.' },
      { q: 'Can refurbished networking devices be used in data centers?', a: 'Yes. Enterprise-grade devices suit data centers, offices, and schools.' },
      { q: 'Are refurbished Wi‑Fi devices compatible with smart offices?', a: 'Yes. They support smart devices and IoT integration.' },
      { q: 'Where can I buy refurbished networking components online?', a: 'Purchase from our site with shipping across India and UAE.' },
    ];

    const CABLES = [
      { q: 'What are refurbished IT cables and accessories?', a: 'Pre-owned power cables, LAN cables, HDMI, adapters, and accessories tested and certified for reuse.' },
      { q: 'Are refurbished cables safe to use?', a: 'Yes. Tested for safety and durability before resale.' },
      { q: 'Do refurbished LAN cables support high-speed internet?', a: 'Yes. CAT5, CAT6, and CAT7 cables support fast networking speeds.' },
      { q: 'Are refurbished accessories compatible with laptops and desktops?', a: 'Yes. Adapters, chargers, and connectors work with most IT devices.' },
      { q: 'Do refurbished HDMI cables support 4K video?', a: 'Yes. Tested for HD and 4K video compatibility.' },
      { q: 'Are refurbished cables cost-effective?', a: 'Yes. Significantly cheaper while maintaining high quality.' },
      { q: 'Do refurbished cables and accessories come with warranty?', a: 'Yes. Backed with a limited warranty.' },
      { q: 'Can refurbished IT accessories be used in offices and schools?', a: 'Yes. Widely used in corporate and educational environments.' },
      { q: 'Are refurbished cables eco-friendly?', a: 'Yes. Buying refurbished reduces e‑waste and supports sustainability.' },
      { q: 'Where can I buy refurbished cables and accessories online?', a: 'Shop on our website with delivery across India and UAE.' },
    ];

    const LAPTOPS = [
      { q: 'What are refurbished laptops and desktops?', a: 'Pre-owned systems restored to full working condition after rigorous testing and repairs.' },
      { q: 'Are refurbished laptops and desktops reliable for daily use?', a: 'Yes. Tested for performance—suitable for office work, studies, and light gaming.' },
      { q: 'Do refurbished laptops come with genuine software?', a: 'Yes. Often include licensed OS and essential drivers pre-installed.' },
      { q: 'Are refurbished desktops upgradeable?', a: 'Yes. You can upgrade RAM, storage, and graphics like new systems.' },
      { q: 'Do refurbished laptops support long battery life?', a: 'Batteries are tested and replaced if required to ensure reliable backup.' },
      { q: 'Are refurbished laptops cost-effective compared to new ones?', a: 'Absolutely—save about 50–70% without compromising quality.' },
      { q: 'Do refurbished laptops and desktops come with warranty?', a: 'Yes. Limited warranty is included for peace of mind.' },
      { q: 'Can refurbished laptops be used for business purposes?', a: 'Yes. Ideal for businesses, startups, and educational institutes.' },
      { q: 'Are refurbished laptops safe for students?', a: 'Yes. Budget-friendly and reliable for online classes and projects.' },
      { q: 'Where can I buy refurbished laptops and desktops online?', a: 'Shop on our website with delivery PAN India, UAE, and Tier‑2/3 countries in Asia.' },
    ];

    const SERVERS_UPS = [
      { q: 'What are refurbished servers?', a: 'Pre-owned enterprise systems restored to deliver high performance for data centers and businesses.' },
      { q: 'Are refurbished servers reliable for business operations?', a: 'Yes. They undergo rigorous testing to ensure enterprise-grade reliability.' },
      { q: 'Do refurbished servers support virtualization?', a: 'Yes. Compatible with VMware, Hyper‑V, and other virtualization platforms.' },
      { q: 'What are refurbished UPS systems?', a: 'Restored UPS units that provide backup power and prevent data loss during outages.' },
      { q: 'Are refurbished UPS systems safe to use?', a: 'Yes. Tested with new or certified batteries for maximum safety.' },
      { q: 'Do refurbished servers come with warranty?', a: 'Yes. Warranty coverage for hardware and performance is included.' },
      { q: 'Can refurbished UPS support large IT setups?', a: 'Yes. Enterprise‑grade UPS units suit data centers, offices, and industrial sites.' },
      { q: 'Are refurbished servers cost-effective?', a: 'Yes. Enterprise performance at nearly half the price of new.' },
      { q: 'Can refurbished servers handle cloud applications?', a: 'Yes. Used for hosting, databases, and private cloud deployments.' },
      { q: 'Where can I buy refurbished servers and UPS systems?', a: 'Buy from our e‑commerce site with PAN India, UAE, and Tier‑2/3 Asian delivery.' },
    ];

    const SPARES = [
      { q: 'What are refurbished IT spare parts?', a: 'Components like RAM, hard drives, motherboards, graphics cards, and accessories restored to working condition.' },
      { q: 'Are refurbished spare parts reliable?', a: 'Yes. Tested and certified to perform like new components.' },
      { q: 'Do refurbished spare parts include storage devices?', a: 'Yes. We provide SSDs, HDDs, and external storage solutions.' },
      { q: 'Are refurbished RAM and processors safe to use?', a: 'Yes. All components are stress‑tested before sale.' },
      { q: 'Do refurbished spare parts come with warranty?', a: 'Yes. Covered by a limited warranty for assurance.' },
      { q: 'Can refurbished parts be used in servers and laptops?', a: 'Yes. We offer compatible parts for desktops, laptops, servers, and networking devices.' },
      { q: 'Are refurbished parts cost‑effective compared to new ones?', a: 'Yes. Reduce IT costs by up to 60% without affecting performance.' },
      { q: 'Do you provide rare and discontinued IT spare parts?', a: 'Yes. We source and refurbish hard‑to‑find parts for older systems.' },
      { q: 'Are refurbished spare parts eco‑friendly?', a: 'Yes. Buying refurbished reduces e‑waste and supports sustainable IT usage.' },
      { q: 'Where can I buy refurbished IT spare parts online?', a: 'Shop on our platform with delivery PAN India, UAE, and Tier‑2/3 countries across Asia.' },
    ];

    // Heuristic slug matching
    if (includesAll(['cctv']) || includesAll(['surveillance'])) return CCTV;
    if (includesAll(['fire', 'alarm'])) return FIRE;
    if (includesAll(['access']) && (includesAll(['control']) || includesAll(['barrier']))) return ACCESS;
    if (includesAll(['pa']) || includesAll(['public','address'])) return PA;
    if (includesAll(['intercom'])) return INTERCOM;
    if (includesAll(['ip','pbx']) || includesAll(['ip-pbx']) || includesAll(['voip'])) return IPPBX;
    if (includesAll(['av']) && (includesAll(['conference']) || includesAll(['conferencing']))) return AVCONF;
    if (includesAll(['network']) || includesAll(['networking']) || includesAll(['router']) || includesAll(['switch'])) return NETWORKING;
    if (includesAll(['cable']) || includesAll(['cables']) || includesAll(['accessory']) || includesAll(['accessories'])) return CABLES;
    if (includesAll(['laptop']) || includesAll(['desktop']) || includesAll(['pc'])) return LAPTOPS;
    if (includesAll(['server']) || includesAll(['ups'])) return SERVERS_UPS;
    if (includesAll(['spare']) || includesAll(['parts']) || includesAll(['ram']) || includesAll(['ssd']) || includesAll(['hdd']) || includesAll(['motherboard']) || includesAll(['gpu'])) return SPARES;
    // Fallback generic
    return [
      { q: 'Are refurbished items reliable?', a: 'Yes. All items are professionally tested and certified.' },
      { q: 'Is there warranty?', a: 'Yes, limited warranty is provided on most products.' },
      { q: 'How fast is delivery?', a: 'Typically 2–6 business days depending on location.' },
      { q: 'Which payments are accepted?', a: 'UPI, cards, and net banking.' },
    ];
  }, [slug]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [wishTick, setWishTick] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        // 1) Resolve category by slug -> id
        const catRes = await api.get("/categories");
        const catsRaw = Array.isArray(catRes.data)
          ? catRes.data
          : (Array.isArray(catRes.data?.categories)
            ? catRes.data.categories
            : (Array.isArray(catRes.data?.data) ? catRes.data.data : []));
        const cats: Category[] = (catsRaw as any[]).map((c:any)=>({ id: Number(c.id), name: String(c.name), slug: c.slug }));
        const bySlug = cats.find(c => (c.slug || "").toLowerCase() === slug.toLowerCase());
        const byName = bySlug ? undefined : cats.find(c => titleCaseFromSlug(c.slug || c.name || "").toLowerCase() === title.toLowerCase());
        const cat = bySlug || byName;
        if (!cat) {
          setProducts([]);
          setError("Category not found");
          return;
        }

        // 2) Fetch products by category_id
        const res = await api.get("/products", { params: { category_id: cat.id, limit: 12 } });
        const raw = Array.isArray((res.data as any)?.products) ? (res.data as any).products : (Array.isArray(res.data) ? res.data : []);
        const list: Product[] = raw.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: Number(p.base_price ?? p.price ?? 0),
          condition: p.product_condition ?? p.condition,
          thumbnail_url: normalizeUrl(p.main_image ?? p.thumbnail_url),
          weight_kg: typeof p.weight_kg !== 'undefined' ? Number(p.weight_kg) : (typeof p.weight !== 'undefined' ? Number(p.weight) : undefined),
        }));
        setProducts(list);
      } catch (e) {
        setProducts([]);
        setError("Failed to load category products");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, title]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-2">{displayTitle}</h1>
          <p className="max-w-2xl mx-auto hk-subheading opacity-95">Explore curated refurbished items in {displayTitle} on HornetKart.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      {/* Content grid */}
      <div className="container mx-auto px-4 hk-section-gap">
        <section className="max-w-6xl mx-auto">
          <h2 className="hk-section-title mb-6 text-center"><span className="hk-underline">{displayTitle}</span> at HornetKart</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {loading && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="hk-card hk-hover-3d p-4 text-center animate-pulse">
                <div className="aspect-video rounded-lg bg-gray-100 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-2/3 mx-auto mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2 mx-auto" />
              </div>
            ))}
            {!loading && products.length === 0 && (
              <div className="col-span-1 sm:col-span-2 md:col-span-3 text-center text-gray-600 py-12">{error || 'No products found in this category.'}</div>
            )}
            {!loading && products.map((p) => (
              <div key={p.id} className="hk-card hk-hover-3d p-4 text-center border rounded-xl bg-white relative">
                <button
                  aria-label="Toggle wishlist"
                  onClick={() => { toggleWishlist({ id: p.id, name: p.name, price: p.price, image: p.thumbnail_url, weightKg: p.weight_kg }); setWishTick((t)=>t+1); }}
                  className={`absolute top-2 right-2 text-sm px-2 py-1 rounded border bg-[#e6f0fb]/90 hover:bg-[var(--primary)] hover:text-white border-[#cfe2f8] ${isWishlisted(p.id) ? 'text-red-500' : ''}`}
                >
                  {isWishlisted(p.id) ? '♥' : '♡'}
                </button>
                <div className="aspect-video rounded-lg bg-gray-100 mb-3" style={{ backgroundImage: p.thumbnail_url ? `url(${p.thumbnail_url})` : undefined, backgroundSize: 'cover' }} />
                <div className="text-xs text-gray-600">{p.condition || 'Refurbished'}</div>
                <div className="font-medium" title={p.name}>{p.name}</div>
                <div className="text-[var(--primary)] font-semibold">₹{p.price}</div>
                <div className="mt-2 flex flex-col sm:flex-row gap-2 text-sm">
                  <Link
                    href={`/products/${toProductSlug(p.name, p.id)}`}
                    className="px-3 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] w-full sm:flex-1 text-center"
                  >
                    View
                  </Link>
                  <button
                    className="px-3 py-2 rounded-md bg-[#e6f0fb] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[#cfe2f8] w-full sm:flex-1"
                    onClick={() => addItem({ id: p.id, name: p.name, price: p.price, qty: 1, image: p.thumbnail_url, weightKg: p.weight_kg })}
                  >
                    Add to cart
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Why HornetKart (category-specific) */}
          <div className="mt-12">
            <h3 className="hk-section-title text-center mb-6">Why <span className="hk-underline">HornetKart</span> for {displayTitle}?</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              {whyItems.map(([h, d]) => (
                <div key={h} className="hk-card hk-hover-3d p-4 text-center">
                  <div className="hk-card-title mb-1">{h}</div>
                  <div className="text-gray-600">{d}</div>
                </div>
              ))}
            </div>
          </div>

          {/* SEO content for category */}
          <div className="mt-12">
            <h3 className="hk-section-title mb-3 text-center">About <span className="hk-underline">{displayTitle}</span></h3>
            <div className="max-w-4xl mx-auto text-sm text-gray-700 space-y-3 text-center">
              <p>
                Explore curated refurbished {displayTitle} from trusted brands. Each unit is professionally inspected, tested, and graded
                to ensure dependable performance at a better price.
              </p>
              <p>
                Ideal for upgrades and rollouts, our {displayTitle} listings include transparent specifications, fair pricing, and
                swift PAN-India delivery. Need help choosing? Our team can recommend the right fit for your project.
              </p>
            </div>
          </div>

          {/* FAQs */}
          <div className="mt-12" style={{backgroundColor:'rgba(56,121,189,0.04)'}}>
            <h3 className="hk-section-title mb-6 text-center"><span className="hk-underline">FAQs</span></h3>
            <FaqList items={faqItems} />
          </div>
        </section>
      </div>
    </div>
  );
}
