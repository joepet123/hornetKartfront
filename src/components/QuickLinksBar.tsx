"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/we-repair", label: "We Repair" },
  { href: "/bulk-orders", label: "Bulk Orders" },
  { href: "/products", label: "Our Products" },
  { href: "/categories", label: "Shop by Categories" },
];

export default function QuickLinksBar() {
  const pathname = (usePathname() || "/").replace(/\/$/, "");
  const items = LINKS.filter(l => l.href.replace(/\/$/, "") !== pathname);
  return (
    <div className="w-full relative z-0">
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex flex-wrap justify-center gap-3 md:gap-4">
          {items.map((l) => (
            <AnimatedCard key={l.href} href={l.href} label={l.label} />
          ))}
        </div>
      </div>

      {/* Scoped styles for animated border */}
      <style jsx>{`
        @keyframes hkBorder {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .hk-animated-border {
          position: relative;
          border-radius: 14px;
        }
        .hk-animated-border::before {
          content: "";
          position: absolute;
          inset: 0;
          padding: 1px;
          border-radius: 14px;
          background: linear-gradient(90deg, rgba(255,255,255,0.0), var(--primary), rgba(255,255,255,0.0));
          background-size: 200% 200%;
          animation: hkBorder 2.2s linear infinite;
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
                  mask-composite: exclude;
        }
      `}</style>
    </div>
  );
}

function AnimatedCard({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="hk-animated-border block bg-transparent border border-[var(--primary)]/50 hover:border-[var(--primary)] hover:ring-2 hover:ring-[var(--primary)]/30 rounded-[14px] hover:shadow-lg transition px-6 md:px-7 py-2 text-sm md:text-base min-w-[140px] md:min-w-[170px] text-center"
    >
      <span className="font-medium text-gray-800">{label}</span>
    </Link>
  );
}
