import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "We Repair ELV & IT Equipment | Certified Technicians & Genuine Parts | HornetKart",
  description: "Professional repair for laptops, desktops, servers, CCTV, fire alarm, access control, PA, VoIP and networking devices. Quick diagnosis, quality parts, and warranty-backed service.",
  openGraph: {
    title: "We Repair ELV & IT Equipment | Certified Technicians & Genuine Parts | HornetKart",
    description: "Professional repair for laptops, desktops, servers, CCTV, fire alarm, access control, PA, VoIP and networking devices. Quick diagnosis, quality parts, and warranty-backed service.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "We Repair ELV & IT Equipment | Certified Technicians & Genuine Parts | HornetKart",
    description: "Professional repair for laptops, desktops, servers, CCTV, fire alarm, access control, PA, VoIP and networking devices. Quick diagnosis, quality parts, and warranty-backed service.",
  },
  alternates: { canonical: "/we-repair" },
};

export default function RepairLayout({ children }: { children: React.ReactNode }) {
  return children;
}
