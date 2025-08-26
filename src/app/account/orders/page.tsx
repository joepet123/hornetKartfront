"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export default function OrdersPage() {
  useAuth({ requireAuth: true });
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const toArray = (x: any): any[] => {
    if (Array.isArray(x)) return x;
    if (Array.isArray(x?.data)) return x.data;
    return [];
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/orders");
        setOrders(toArray(res.data));
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="py-6">Loading orders...</div>;
  if (error) return <div className="py-6 text-red-600 text-sm">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-sm">No orders yet.</div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o.id} href={`/account/orders/${o.id}`} className="block border rounded-md p-4 hover:border-[var(--primary)]">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Order #{o.id}</div>
                  <div className="text-sm text-gray-600">{new Date(o.created_at || Date.now()).toLocaleString()}</div>
                </div>
                <div className="text-sm font-semibold">{o.status || "Processing"}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
