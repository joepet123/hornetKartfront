import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sell Old IT & ELV Equipment | Instant Evaluation & Secure Payouts | HornetKart",
  description: "Sell laptops, desktops, servers, CCTV, networking and ELV equipment to HornetKart. Get quick quotes, fair pricing and secure payouts with verified KYC.",
  openGraph: {
    title: "Sell Old IT & ELV Equipment | Instant Evaluation & Secure Payouts | HornetKart",
    description: "Sell laptops, desktops, servers, CCTV, networking and ELV equipment to HornetKart. Get quick quotes, fair pricing and secure payouts with verified KYC.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sell Old IT & ELV Equipment | Instant Evaluation & Secure Payouts | HornetKart",
    description: "Sell laptops, desktops, servers, CCTV, networking and ELV equipment to HornetKart. Get quick quotes, fair pricing and secure payouts with verified KYC.",
  },
  alternates: { canonical: "/sell-to-us" },
};

export default function SellLayout({ children }: { children: React.ReactNode }) {
  return children;
}
