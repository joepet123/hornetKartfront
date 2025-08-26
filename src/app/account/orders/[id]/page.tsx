"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "../../../../lib/api";
import { useAuth } from "../../../../hooks/useAuth";

export default function OrderDetailPage() {
  useAuth({ requireAuth: true });
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<any | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const toArray = (x: any): any[] => (Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : []);
        const [oRes, pRes] = await Promise.all([
          api.get(`/orders/${orderId}`),
          api.get(`/orders/${orderId}/payments`).catch(() => ({ data: [] })),
        ]);
        setOrder(oRes.data?.data || oRes.data || null);
        setPayments(toArray(pRes.data));
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Failed to load order");
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  async function cancelOrder() {
    if (!orderId) return;
    if (!confirm("Are you sure you want to cancel this order?")) return;
    setActionLoading(true);
    try {
      await api.post(`/orders/${orderId}/cancel`);
      // refresh
      const res = await api.get(`/orders/${orderId}`);
      setOrder(res.data?.data || res.data || null);
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || "Failed to cancel");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <div className="py-6">Loading order...</div>;
  if (error) return <div className="py-6 text-red-600 text-sm">{error}</div>;
  if (!order) return <div className="py-6">Order not found.</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Order #{order.id}</h1>
        <div className="text-sm font-semibold">{order.status}</div>
      </div>
      <div className="text-sm text-gray-600">Placed on {new Date(order.created_at || Date.now()).toLocaleString()}</div>

      <div className="border rounded-md p-4">
        <div className="font-semibold mb-2">Items</div>
        <div className="space-y-2">
          {(order.items || []).map((it: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <div>{it.name} × {it.qty}</div>
              <div>{it.price}</div>
            </div>
          ))}
          {(!order.items || order.items.length === 0) && (
            <div className="text-sm">No item details available.</div>
          )}
        </div>
      </div>

      <div className="border rounded-md p-4">
        <div className="font-semibold mb-2">Payments</div>
        <div className="space-y-2">
          {payments.length === 0 ? (
            <div className="text-sm">No payments recorded.</div>
          ) : payments.map((p: any) => (
            <div key={p.id} className="flex items-center justify-between text-sm">
              <div>#{p.id} • {p.method || "Payment"}</div>
              <div>{p.status || "Paid"} • {p.amount}</div>
            </div>
          ))}
        </div>
      </div>

      {order.status && ["pending", "processing"].includes(String(order.status).toLowerCase()) && (
        <button onClick={cancelOrder} disabled={actionLoading} className="bg-red-600 text-white px-4 py-2 rounded-md disabled:opacity-60">
          {actionLoading ? "Cancelling..." : "Cancel Order"}
        </button>
      )}
    </div>
  );
}
