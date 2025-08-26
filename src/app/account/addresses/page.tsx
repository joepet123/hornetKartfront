"use client";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

interface Address {
  id?: number;
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  zip?: string;
  phone?: string;
  country?: string;
}

export default function AddressesPage() {
  useAuth({ requireAuth: true });
  const [list, setList] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Address>({});
  const [saving, setSaving] = useState(false);

  const toArray = (x: any): any[] => {
    if (Array.isArray(x)) return x;
    if (Array.isArray(x?.data)) return x.data;
    return [];
  };

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/addresses");
      setList(toArray(res.data));
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to load addresses");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function save() {
    setSaving(true);
    try {
      await api.post("/addresses", form);
      setForm({});
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || "Failed to save address");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id?: number) {
    if (!id) return;
    if (!confirm("Delete this address?")) return;
    try {
      await api.delete(`/addresses/${id}`);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || "Failed to delete");
    }
  }

  async function setDefault(id?: number) {
    if (!id) return;
    try {
      await api.post(`/addresses/${id}/set-default`);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || "Failed to set default");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Addresses</h1>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : (
        <div className="space-y-3">
          {list.length === 0 && <div className="text-sm">No addresses added.</div>}
          {list.map((a) => (
            <div key={a.id} className="border rounded-md p-4 flex items-start justify-between gap-4">
              <div className="text-sm">
                <div className="font-medium">{a.name}</div>
                <div>{a.line1}{a.line2 ? ", " + a.line2 : ""}</div>
                <div>{a.city}, {a.state} {a.zip}</div>
                <div>{a.country}</div>
                <div>{a.phone}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setDefault(a.id)} className="text-[var(--primary)] text-sm">Set default</button>
                <button onClick={() => remove(a.id)} className="text-red-600 text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="border rounded-md p-4">
        <div className="font-semibold mb-3">Add new address</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className="border rounded-md px-3 py-2" placeholder="Full name" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="border rounded-md px-3 py-2" placeholder="Phone" value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="border rounded-md px-3 py-2 md:col-span-2" placeholder="Address line 1" value={form.line1 || ""} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
          <input className="border rounded-md px-3 py-2 md:col-span-2" placeholder="Address line 2" value={form.line2 || ""} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
          <input className="border rounded-md px-3 py-2" placeholder="City" value={form.city || ""} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input className="border rounded-md px-3 py-2" placeholder="State" value={form.state || ""} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <input className="border rounded-md px-3 py-2" placeholder="ZIP" value={form.zip || ""} onChange={(e) => setForm({ ...form, zip: e.target.value })} />
          <input className="border rounded-md px-3 py-2" placeholder="Country" value={form.country || ""} onChange={(e) => setForm({ ...form, country: e.target.value })} />
        </div>
        <button onClick={save} disabled={saving} className="mt-3 bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60">{saving ? "Saving..." : "Save address"}</button>
      </div>
    </div>
  );
}
