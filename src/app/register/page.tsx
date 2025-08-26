"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", { name, email, phone, password });
      // Do not auto-login. Redirect user to verify email instructions
      router.push(`/verify-email?email=${encodeURIComponent(email)}&justRegistered=1`);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] md:min-h-[calc(100vh-140px)] flex items-center justify-center relative">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-neutral-900 via-black to-neutral-800">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(800px 400px at 0% 0%, var(--primary), transparent), radial-gradient(600px 300px at 100% 100%, var(--primary), transparent)" }} />
      </div>
      <div className="w-full max-w-md px-4">
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl border border-black/5 p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Create your account</h1>
          <p className="text-sm text-gray-500 mb-4">Register to start managing your orders and wishlist</p>
          {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full name</label>
              <input
                className="w-full border rounded-md px-3 py-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="w-full border rounded-md px-3 py-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                type="tel"
                className="w-full border rounded-md px-3 py-2"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                className="w-full border rounded-md px-3 py-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Confirm password</label>
              <input
                type="password"
                className="w-full border rounded-md px-3 py-2"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>
          <p className="mt-4 text-sm text-center">
            Already have an account? <a href="/login" className="text-[var(--primary)]">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  );
}
