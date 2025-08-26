"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Package, Heart, MapPin, User as UserIcon, Shield, Menu, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { api } from "../../lib/api";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth({ requireAuth: true });
  const pathname = usePathname();
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [wishlistCount, setWishlistCount] = useState<number>(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NAV = [
    { href: "/account", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { href: "/account/orders", label: "My Orders", icon: <Package className="w-4 h-4" /> },
    { href: "/account/wishlist", label: "Wishlist", icon: <Heart className="w-4 h-4" /> },
    { href: "/account/addresses", label: "Addresses", icon: <MapPin className="w-4 h-4" /> },
    { href: "/account/profile", label: "Profile", icon: <UserIcon className="w-4 h-4" /> },
    { href: "/account/security", label: "Security", icon: <Shield className="w-4 h-4" /> },
  ];

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/account") return pathname === "/account";
    return pathname.startsWith(href);
  };

  useEffect(() => {
    const toArray = (x: any): any[] => (Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : []);
    (async () => {
      try {
        const [o, w] = await Promise.all([
          api.get("/orders").catch(() => ({ data: [] })),
          api.get("/wishlist").catch(() => ({ data: [] })),
        ]);
        setOrdersCount(toArray((o as any).data).length);
        setWishlistCount(toArray((w as any).data).length);
      } catch {}
    })();
  }, []);

  if (loading) {
    return <div className="container mx-auto px-4 py-10">Loading your account...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Desktop sidebar */}
      <aside className="hidden md:block md:col-span-1 rounded-xl h-fit sticky top-24 overflow-hidden shadow">
        <div className="text-white p-5 bg-[var(--primary)]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center text-white font-semibold uppercase">
              {(user?.name || user?.email || "U").slice(0,1)}
            </div>
            <div>
              <div className="text-[12px] opacity-90">Signed in as</div>
              <div className="font-semibold text-base leading-5">{user?.name || user?.email}</div>
            </div>
          </div>
        </div>
        <nav className="flex flex-col gap-1 bg-gradient-to-b from-neutral-900 via-black to-neutral-800 p-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] transition-colors border border-transparent ${
                isActive(item.href)
                  ? "bg-[var(--primary)] text-white border-white/10"
                  : "text-white/80 hover:text-white hover:bg-[var(--primary)]/90"
              }`}
            >
              <span className={`shrink-0 ${isActive(item.href) ? "text-white" : "text-[var(--primary)] group-hover:text-white"}`}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
              {(item.href === "/account/orders" && ordersCount > 0) && (
                <span className="ml-auto inline-flex items-center justify-center min-w-[22px] h-5 rounded-full bg-white/20 text-white text-[11px] px-1.5">
                  {Math.min(99, ordersCount)}
                </span>
              )}
              {(item.href === "/account/wishlist" && wishlistCount > 0) && (
                <span className="ml-auto inline-flex items-center justify-center min-w-[22px] h-5 rounded-full bg-white/20 text-white text-[11px] px-1.5">
                  {Math.min(99, wishlistCount)}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="md:col-span-3">
        <div className="rounded-md mb-4 p-4 bg-[var(--primary)] text-white flex items-center justify-between">
          <div className="text-sm opacity-90">Dashboard</div>
          <div className="text-xl font-bold">Welcome, {user?.name || user?.email}</div>
          {/* Mobile drawer toggle */}
          <button className="md:hidden inline-flex items-center gap-2 text-white/90 bg-white/10 hover:bg-white/20 rounded-md px-3 py-1.5 text-sm" onClick={() => setMobileOpen(true)}>
            <Menu className="w-4 h-4" /> Menu
          </button>
        </div>
        {children}
      </main>
      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-[200]">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 max-w-[85%] bg-neutral-900 text-white shadow-lg animate-[slideIn_.2s_ease-out]">
            <div className="p-4 bg-[var(--primary)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center text-white font-semibold uppercase">
                  {(user?.name || user?.email || "U").slice(0,1)}
                </div>
                <div className="font-semibold text-sm leading-5 truncate max-w-[140px]">{user?.name || user?.email}</div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="text-white/90 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-2">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] transition-colors ${
                    isActive(item.href)
                      ? "bg-[var(--primary)] text-white"
                      : "text-white/80 hover:text-white hover:bg-[var(--primary)]/90"
                  }`}
                >
                  <span className={`shrink-0 ${isActive(item.href) ? "text-white" : "text-[var(--primary)] group-hover:text-white"}`}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                  {(item.href === "/account/orders" && ordersCount > 0) && (
                    <span className="ml-auto inline-flex items-center justify-center min-w-[22px] h-5 rounded-full bg-white/20 text-white text-[11px] px-1.5">
                      {Math.min(99, ordersCount)}
                    </span>
                  )}
                  {(item.href === "/account/wishlist" && wishlistCount > 0) && (
                    <span className="ml-auto inline-flex items-center justify-center min-w-[22px] h-5 rounded-full bg-white/20 text-white text-[11px] px-1.5">
                      {Math.min(99, wishlistCount)}
                    </span>
                  )}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
