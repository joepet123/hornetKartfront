"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export default function WishlistPage() {
  useAuth({ requireAuth: true });
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const toArray = (x: any): any[] => {
    if (Array.isArray(x)) return x;
    if (Array.isArray(x?.data)) return x.data;
    return [];
  };

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/wishlist");
      setItems(toArray(res.data));
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(product_id: number) {
    try {
      await api.delete(`/wishlist/${product_id}`);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || "Failed to remove");
    }
  }

  if (loading) return <div className="py-6">Loading wishlist...</div>;
  if (error) return <div className="py-6 text-red-600 text-sm">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-sm">No items in wishlist.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((it: any) => (
            <div key={it.id || it.product_id} className="border rounded-md p-4">
              <div className="font-medium mb-1">{it.name || it.product_name || `Product #${it.product_id}`}</div>
              <div className="flex gap-2 mt-2">
                <Link href={`/products?product_id=${it.product_id || it.id}`} className="text-[var(--primary)] text-sm">View</Link>
                <button onClick={() => remove(it.product_id || it.id)} className="text-red-600 text-sm">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
