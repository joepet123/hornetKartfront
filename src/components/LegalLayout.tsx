"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type TocItem = { id: string; label: string };

export default function LegalLayout({
  title,
  subtitle,
  children,
  toc,
  updatedAt,
  hideLeftNav,
  simple,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  toc?: TocItem[];
  updatedAt?: string;
  hideLeftNav?: boolean;
  simple?: boolean;
}) {
  // Auto-build TOC from h2 if not provided
  const [autoToc, setAutoToc] = useState<TocItem[]>([]);
  useEffect(() => {
    if (toc && toc.length) return;
    const hs = Array.from(document.querySelectorAll("main h2[id]"));
    const items = hs.map((h) => ({ id: h.id, label: h.textContent || "" }));
    setAutoToc(items);
  }, [toc]);

  const tocItems = useMemo(() => toc && toc.length ? toc : autoToc, [toc, autoToc]);

  const leftNav = [
    { href: "/legal/terms", label: "Terms of Service" },
    { href: "/legal/privacy", label: "Privacy Policy" },
    { href: "/legal/cookies", label: "Cookies Policy" },
    { href: "/legal/refund", label: "Refund & Returns" },
    { href: "/legal/disclaimer", label: "Disclaimer" },
  ];

  return (
    <div>
      <section className="relative overflow-hidden text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-8 md:py-10 text-left">
          <h1 className="text-xl md:text-2xl font-semibold mb-1">{title}</h1>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {!simple ? (
          <div className="grid md:grid-cols-12 gap-6">
            {/* Left: Legal index (optional) */}
            {!hideLeftNav && (
              <aside className="md:col-span-3 hidden md:block">
                <nav className="sticky top-24 bg-white border rounded-lg p-4 text-sm">
                  <ul className="space-y-2">
                    {leftNav.map((n) => (
                      <li key={n.href}>
                        <Link href={n.href} className="text-gray-700 hover:text-[var(--primary)]">{n.label}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </aside>
            )}

            {/* Center: Content */}
            <main className={`${hideLeftNav ? 'md:col-span-9 lg:col-span-9' : 'md:col-span-6 lg:col-span-7'} bg-white border rounded-xl p-5 md:p-7 prose prose-sm md:prose-base max-w-none prose-h2:text-[20px] prose-h2:font-medium prose-h2:mt-5 prose-h2:mb-2 prose-p:leading-relaxed text-left`}>
              {(subtitle || updatedAt) && (
                <div className="not-prose mb-4">
                  {subtitle && (
                    <p className="text-[13px] md:text-sm font-semibold underline underline-offset-2 text-[var(--primary)]">
                      {subtitle}
                    </p>
                  )}
                  {updatedAt && (
                    <div className="text-[12px] font-semibold underline underline-offset-2 text-[var(--primary)]">
                      Last updated: {updatedAt}
                    </div>
                  )}
                </div>
              )}
              {children}
            </main>

            {/* Right: TOC */}
            <aside className="md:col-span-3 hidden md:block">
              <div className="sticky top-24 bg-white border rounded-lg p-4 text-sm">
                <div className="font-semibold mb-3">Contents</div>
                <ul className="space-y-2">
                  {tocItems.map((t) => (
                    <li key={t.id}>
                      <a className="text-gray-700 hover:text-[var(--primary)]" href={`#${t.id}`}>{t.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        ) : (
          <main className="max-w-4xl mx-auto bg-white border rounded-xl p-5 md:p-7 text-[17px] leading-relaxed text-left [&_h2]:text-[20px] [&_h2]:font-medium [&_h2]:mt-5 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5">
            {(subtitle || updatedAt) && (
              <div className="mb-4">
                {subtitle && (
                  <p className="text-[13px] md:text-sm font-semibold underline underline-offset-2 text-[var(--primary)]">
                    {subtitle}
                  </p>
                )}
                {updatedAt && (
                  <div className="text-[12px] font-semibold underline underline-offset-2 text-[var(--primary)]">
                    Last updated: {updatedAt}
                  </div>
                )}
              </div>
            )}
            {children}
          </main>
        )}
      </div>
    </div>
  );
}
