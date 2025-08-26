"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../hooks/useAuth";
import Link from "next/link";

export default function AccountOverviewPage() {
  const { user, loading: authLoading } = useAuth({ requireAuth: true });
  const [recentOrder, setRecentOrder] = useState<any | null>(null);
  const [wishCount, setWishCount] = useState<number>(0);
  const [defaultAddress, setDefaultAddress] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [ordersRes, wishRes, addrRes] = await Promise.all([
          api.get("/orders").catch(() => ({ data: [] })),
          api.get("/wishlist").catch(() => ({ data: [] })),
          api.get("/addresses/default").catch(() => ({ data: null })),
        ]);
        const toArray = (x: any): any[] => (Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : []);
        const orders = toArray((ordersRes as any).data);
        setRecentOrder(orders.length > 0 ? orders[0] : null);
        const wishlist = toArray((wishRes as any).data);
        setWishCount(wishlist.length);
        const defAddr = (addrRes as any).data?.data || (addrRes as any).data || null;
        setDefaultAddress(defAddr);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (authLoading || loading) return <div className="py-8">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {user?.name || user?.email}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-md p-4">
          <div className="text-sm text-gray-500">Recent Order</div>
          {recentOrder ? (
            <div className="mt-2">
              <div className="font-medium">#{recentOrder.id} • {recentOrder.status}</div>
              <div className="text-sm text-gray-600">{new Date(recentOrder.created_at || Date.now()).toLocaleString()}</div>
              <Link href={`/account/orders/${recentOrder.id}`} className="text-[var(--primary)] text-sm">View details</Link>
            </div>
          ) : (
            <div className="mt-2 text-sm">No orders yet.</div>
          )}
        </div>
        <div className="border rounded-md p-4">
          <div className="text-sm text-gray-500">Wishlist</div>
          <div className="mt-2 text-2xl font-bold">{wishCount}</div>
          <Link href="/account/wishlist" className="text-[var(--primary)] text-sm">Go to wishlist</Link>
        </div>
        <div className="border rounded-md p-4">
          <div className="text-sm text-gray-500">Default Address</div>
          {defaultAddress ? (
            <div className="mt-2 text-sm text-gray-700">
              <div>{defaultAddress.name}</div>
              <div>{defaultAddress.line1}{defaultAddress.line2 ? ", " + defaultAddress.line2 : ""}</div>
              <div>{defaultAddress.city}, {defaultAddress.state} {defaultAddress.zip}</div>
            </div>
          ) : (
            <div className="mt-2 text-sm">No default address. <Link className="text-[var(--primary)]" href="/account/addresses">Add one</Link></div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link href="/account/orders" className="border rounded-md p-4 text-center hover:border-[var(--primary)]">Orders</Link>
        <Link href="/account/wishlist" className="border rounded-md p-4 text-center hover:border-[var(--primary)]">Wishlist</Link>
        <Link href="/account/addresses" className="border rounded-md p-4 text-center hover:border-[var(--primary)]">Addresses</Link>
        <Link href="/account/security" className="border rounded-md p-4 text-center hover:border-[var(--primary)]">Security</Link>
      </div>
    </div>
  );
}
