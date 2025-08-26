"use client";
import { useState } from "react";
import { api } from "../../lib/api";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const token = res.data?.token || res.data?.access_token || res.data?.data?.token;
      if (!token) throw new Error("Invalid login response");
      localStorage.setItem("auth_token", token);
      router.push("/");
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Login failed";
      const code = err?.response?.data?.code || err?.response?.data?.error;
      if (code === "email_not_verified" || /verify|verification|unverified/i.test(String(message))) {
        // Redirect to verification page with email prefilled
        router.push(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }
      setError(message);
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
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome back</h1>
          <p className="text-sm text-gray-500 mb-4">Sign in to continue to your account</p>
          {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}
          <form onSubmit={onSubmit} className="space-y-4">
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
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                className="w-full border rounded-md px-3 py-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="mt-4 text-sm text-center">
            New here? <a href="/register" className="text-[var(--primary)]">Create an account</a>
          </p>
        </div>
      </div>
    </div>
  );
}
