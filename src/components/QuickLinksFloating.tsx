import Link from "next/link";

export default function QuickLinksFloating() {
  return (
    <div className="hidden lg:block fixed right-4 top-1/3 z-30">
      <div className="w-56 border rounded-2xl shadow bg-white/95 backdrop-blur" style={{backgroundColor:'rgba(255,56,96,0.06)'}}>
        <div className="px-4 py-3 font-semibold text-center">Quick Links</div>
        <div className="px-3 pb-3 space-y-2 text-sm">
          <Link className="block border rounded p-2 bg-white hover:bg-gray-50" href="/products">Browse Products</Link>
          <Link className="block border rounded p-2 bg-white hover:bg-gray-50" href="/we-repair">We Repair</Link>
          <Link className="block border rounded p-2 bg-white hover:bg-gray-50" href="/bulk-orders">Bulk Orders</Link>
          <Link className="block border rounded p-2 bg-white hover:bg-gray-50" href="/sell-to-us">Sell to Us</Link>
          <Link className="block border rounded p-2 bg-white hover:bg-gray-50" href="/contact">Contact</Link>
        </div>
      </div>
    </div>
  );
}
