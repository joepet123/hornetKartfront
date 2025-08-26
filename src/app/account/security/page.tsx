"use client";
import { useState } from "react";
import { api } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export default function SecurityPage() {
  useAuth({ requireAuth: true });
  const [current_password, setCurrent] = useState("");
  const [new_password, setNew] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await api.post("/auth/change-password", { current_password, new_password });
      setSuccess("Password changed successfully.");
      setCurrent("");
      setNew("");
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Security</h1>
      <form onSubmit={onSubmit} className="max-w-md space-y-4">
        {error && <div className="text-sm text-red-600">{error}</div>}
        {success && <div className="text-sm text-green-600">{success}</div>}
        <div>
          <label className="block text-sm font-medium mb-1">Current password</label>
          <input type="password" className="w-full border rounded-md px-3 py-2" value={current_password} onChange={(e) => setCurrent(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">New password</label>
          <input type="password" className="w-full border rounded-md px-3 py-2" value={new_password} onChange={(e) => setNew(e.target.value)} required />
        </div>
        <button type="submit" className="bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60" disabled={loading}>
          {loading ? "Updating..." : "Change password"}
        </button>
      </form>
    </div>
  );
}
