"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ShoppingCart, Heart, User, Search, Camera, Flame, Lock, Megaphone, Phone, PhoneCall, Video, Router, Plug, Laptop, Server, Cog, ChevronDown, Menu, X } from "lucide-react";
import { cartItemCount } from "../lib/cart";
import { wishlistCount, wishlistCountAsync } from "../lib/wishlist";
import { slugify } from "../lib/slug";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories", mega: true },
  { href: "/we-repair", label: "We Repair" },
  { href: "/bulk-orders", label: "Bulk Orders" },
  { href: "/sell-to-us", label: "Sell to Us" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const CATEGORIES = [
  "CCTV & Surveillance",
  "Fire Alarm Systems",
  "Access Control & Barriers",
  "PA Systems",
  "Intercoms",
  "IP-PBX & VoIP",
  "AV Conferencing",
  "Networking Components",
  "Cables & Accessories",
  "Used Laptops & Desktops",
  "Servers, UPS",
  "Spare Parts",
];

export default function Header() {
  const [showMega, setShowMega] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const megaRef = useRef<HTMLDivElement | null>(null);
  const [q, setQ] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [authed, setAuthed] = useState(false);

  const CAT_ICONS: Record<string, JSX.Element> = {
    "CCTV & Surveillance": <Camera className="w-6 h-6 text-[var(--primary)]" />,
    "Fire Alarm Systems": <Flame className="w-6 h-6 text-[var(--primary)]" />,
    "Access Control & Barriers": <Lock className="w-6 h-6 text-[var(--primary)]" />,
    "PA Systems": <Megaphone className="w-6 h-6 text-[var(--primary)]" />,
    "Intercoms": <Phone className="w-6 h-6 text-[var(--primary)]" />,
    "IP-PBX & VoIP": <PhoneCall className="w-6 h-6 text-[var(--primary)]" />,
    "AV Conferencing": <Video className="w-6 h-6 text-[var(--primary)]" />,
    "Networking Components": <Router className="w-6 h-6 text-[var(--primary)]" />,
    "Cables & Accessories": <Plug className="w-6 h-6 text-[var(--primary)]" />,
    "Used Laptops & Desktops": <Laptop className="w-6 h-6 text-[var(--primary)]" />,
    "Servers, UPS": <Server className="w-6 h-6 text-[var(--primary)]" />,
    "Spare Parts": <Cog className="w-6 h-6 text-[var(--primary)]" />,
  };

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMega(false);
    };
    const onDocClick = (e: MouseEvent) => {
      if (!showMega) return;
      const target = e.target as Node;
      if (megaRef.current && !megaRef.current.contains(target)) {
        setShowMega(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    document.addEventListener("click", onDocClick);
    return () => {
      window.removeEventListener("keydown", onEsc);
      document.removeEventListener("click", onDocClick);
    };
  }, [showMega]);

  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try { if (mounted) setCartCount(cartItemCount()); } catch {}
      try {
        const count = await wishlistCountAsync().catch(() => wishlistCount());
        if (mounted) setWishCount(count);
      } catch {
        if (mounted) setWishCount(wishlistCount());
      }
    };
    refresh();
    const onCart = () => { void refresh(); };
    const onWish = () => { void refresh(); };
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.includes("hk_cart") || e.key.includes("hk_wishlist") || e.key === "auth_token") {
        void refresh();
      }
    };
    window.addEventListener("cart:updated" as any, onCart as any);
    window.addEventListener("wishlist:updated" as any, onWish as any);
    window.addEventListener("storage", onStorage);
    return () => {
      mounted = false;
      window.removeEventListener("cart:updated" as any, onCart as any);
      window.removeEventListener("wishlist:updated" as any, onWish as any);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    const refreshAuth = () => {
      try { setAuthed(!!localStorage.getItem("auth_token")); } catch { setAuthed(false); }
    };
    refreshAuth();
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "auth_token") refreshAuth();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const logout = () => {
    try { localStorage.removeItem("auth_token"); } catch {}
    setAuthed(false);
    if (typeof window !== "undefined") window.location.href = "/login";
  };

  return (
    <header className="w-full border-b bg-gray-900 md:bg-white sticky top-0 z-[100]">
      {/* Top bar with logo, search, auth/cart */}
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src="/hk-logo.png" alt="HornetKart" className="h-16 w-auto md:hidden" />
          <img src="/hk-logo.gif" alt="HornetKart" className="h-16 w-auto hidden md:block" />
        </Link>

        {/* Mobile Icons - Wishlist, Auth & Cart */}
        <div className="md:hidden flex items-center gap-3 ml-4">
          <Link href="/wishlist" className="relative text-white hover:text-gray-300 p-1">
            <Heart className="w-6 h-6" />
            {wishCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] leading-4 px-1.5 rounded-full min-w-[16px] text-center">
                {Math.min(99, wishCount)}
              </span>
            )}
          </Link>
          {authed ? (
            <Link href="/account" className="text-white hover:text-gray-300 p-1" title="My Account">
              <User className="w-6 h-6" />
            </Link>
          ) : (
            <Link href="/login" className="text-white hover:text-gray-300 p-1" title="Login">
              <User className="w-6 h-6" />
            </Link>
          )}
          <Link href="/cart" className="relative text-white hover:text-gray-300 p-1">
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] leading-4 px-1.5 rounded-full min-w-[16px] text-center">
                {Math.min(99, cartCount)}
              </span>
            )}
          </Link>
          <button 
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="text-white hover:text-gray-300 p-1"
            aria-label="Toggle menu"
          >
            {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-2xl mx-4">
          <form
            className="w-full flex items-center gap-2 border rounded-md px-3 py-2 shadow-sm"
            action="/products"
          >
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              name="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products..."
              className="w-full outline-none text-sm"
            />
            <button className="bg-[var(--primary)] text-white text-sm px-4 py-1.5 rounded-md">
              Search
            </button>
          </form>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Link href="/wishlist" className="relative text-gray-700 hover:text-[var(--primary)] hidden sm:block">
            <Heart className="w-5 h-5 md:w-6 md:h-6" />
            {wishCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] leading-4 px-1.5 rounded-full min-w-[16px] text-center">
                {Math.min(99, wishCount)}
              </span>
            )}
          </Link>
          {authed ? (
            <div className="flex items-center gap-2 md:gap-3">
              <Link href="/account" className="text-gray-700 hover:text-[var(--primary)] hidden sm:block" title="My Account">
                <User className="w-5 h-5 md:w-6 md:h-6" />
              </Link>
              <button onClick={logout} className="text-xs md:text-sm text-gray-700 hover:text-[var(--primary)] hidden md:block">Logout</button>
            </div>
          ) : (
            <Link href="/login" className="text-gray-700 hover:text-[var(--primary)] hidden sm:block" title="Login">
              <User className="w-5 h-5 md:w-6 md:h-6" />
            </Link>
          )}
          <Link href="/cart" className="relative text-gray-700 hover:text-[var(--primary)] hidden md:block">
            <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] leading-4 px-1.5 rounded-full min-w-[16px] text-center">
                {Math.min(99, cartCount)}
              </span>
            )}
          </Link>
          
          {/* Desktop Mobile Menu Button - Hidden on mobile since we moved it */}
          <button 
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="hidden"
            aria-label="Toggle menu"
          >
            {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Centered nav */}
      <div className="border-t">
        <nav className="container mx-auto px-4 hidden md:flex items-center justify-center gap-6 py-2">
          {NAV_ITEMS.map((item) => (
            <div key={item.href} className="relative" ref={item.mega ? megaRef : undefined}>
              {item.mega ? (
                <div className="inline-flex items-center gap-1">
                  <Link href={item.href} className="py-2 text-gray-700 hover:text-[var(--primary)] font-semibold">
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setShowMega((v) => !v); }}
                    className="py-2 px-1 text-gray-700 hover:text-[var(--primary)] inline-flex items-center"
                    aria-haspopup="menu"
                    aria-expanded={showMega}
                    aria-label="Toggle categories menu"
                  >
                    <ChevronDown strokeWidth={3} className={`w-5 h-5 transition-transform text-[var(--primary)] ${showMega ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              ) : (
                <Link href={item.href} className="py-2 text-gray-700 hover:text-[var(--primary)] font-semibold">
                  {item.label}
                </Link>
              )}

              {item.mega && showMega && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[min(100vw-2rem,900px)] bg-white rounded-xl p-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {CATEGORIES.map((c) => (
                      <Link
                        key={c}
                        href={`/category/${slugify(c)}`}
                        className="flex items-center gap-3 p-3 rounded-md text-gray-800 hover:text-[var(--primary)]"
                        onClick={() => setShowMega(false)}
                      >
                        <span aria-hidden className="shrink-0">{CAT_ICONS[c] || <Cog className="w-6 h-6 text-[var(--primary)]" />}</span>
                        <span className="text-base font-medium">{c}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden border-t bg-gray-50">
        <div className="container mx-auto px-4 py-3">
          <form className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white shadow-sm" action="/products">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              name="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products..."
              className="w-full outline-none text-sm"
            />
            <button className="bg-[var(--primary)] text-white text-xs px-3 py-1.5 rounded-md">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Hamburger Menu */}
      {showMobileMenu && (
        <div className="md:hidden border-t bg-white shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="space-y-4">
              {NAV_ITEMS.map((item) => (
                <div key={item.href}>
                  {item.mega ? (
                    <div>
                      <Link 
                        href={item.href} 
                        className="block py-2 text-gray-700 font-semibold text-center"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        {item.label}
                      </Link>
                      <div className="mt-2 pl-4 space-y-2">
                        {CATEGORIES.map((c) => (
                          <Link
                            key={c}
                            href={`/category/${slugify(c)}`}
                            className="flex items-center gap-2 py-2 text-sm text-gray-600 hover:text-[var(--primary)]"
                            onClick={() => setShowMobileMenu(false)}
                          >
                            <span className="shrink-0">{CAT_ICONS[c] || <Cog className="w-4 h-4 text-[var(--primary)]" />}</span>
                            <span>{c}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Link 
                      href={item.href} 
                      className="block py-2 text-gray-700 font-semibold text-center hover:text-[var(--primary)]"
                      onClick={() => setShowMobileMenu(false)}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
              
              {/* Mobile Auth Links */}
              <div className="border-t pt-4 space-y-2 text-center">
                <Link href="/wishlist" className="block py-2 text-gray-700 hover:text-[var(--primary)]" onClick={() => setShowMobileMenu(false)}>
                  Wishlist {wishCount > 0 && `(${wishCount})`}
                </Link>
                {authed ? (
                  <>
                    <Link href="/account" className="block py-2 text-gray-700 hover:text-[var(--primary)]" onClick={() => setShowMobileMenu(false)}>
                      My Account
                    </Link>
                    <button onClick={() => { logout(); setShowMobileMenu(false); }} className="block w-full py-2 text-gray-700 hover:text-[var(--primary)]">
                      Logout
                    </button>
                  </>
                ) : (
                  <Link href="/login" className="block py-2 text-gray-700 hover:text-[var(--primary)]" onClick={() => setShowMobileMenu(false)}>
                    Login
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
