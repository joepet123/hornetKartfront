"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getWishlist, fetchWishlist, removeFromWishlistAsync, WishlistItem } from "../../lib/wishlist";
import { addItem } from "../../lib/cart";

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);

  const refresh = async () => {
    const list = await fetchWishlist().catch(() => getWishlist());
    setItems(list);
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">My Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-gray-600">Your wishlist is empty. <Link href="/products" className="underline">Browse products</Link></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((it) => (
            <div key={it.id} className="border rounded-xl p-3 bg-white flex gap-4 items-center">
              <div className="w-28 h-20 bg-gray-100 rounded-md shrink-0" style={{ backgroundImage: `url(${it.image || ''})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              <div className="flex-1 min-w-0">
                <Link href={`/products/${it.id}`} className="font-medium truncate block">{it.name}</Link>
                {it.price !== undefined && <div className="text-[var(--primary)] font-semibold">₹{it.price}</div>}
                <div className="mt-2 flex gap-2 text-sm">
                  <button
                    className="px-3 py-1 bg-[var(--primary)] text-white rounded-md"
                    onClick={() => { addItem({ id: it.id, name: it.name, price: it.price || 0, qty: 1, image: it.image, weightKg: it.weightKg }); alert('Added to cart'); }}
                  >
                    Add to cart
                  </button>
                  <button
                    className="px-3 py-1 border rounded-md"
                    onClick={async () => { await removeFromWishlistAsync(it.id); await refresh(); }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
