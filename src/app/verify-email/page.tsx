"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "../../lib/api";
export const dynamic = 'force-dynamic';

function VerifyEmailContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const token = sp?.get("token") || "";
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">(token ? "verifying" : "idle");
  const [message, setMessage] = useState<string>("");
  const [email, setEmail] = useState("");
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      setStatus("verifying");
      try {
        const res = await api.post("/auth/verify-email", { token });
        const msg = res.data?.message || "Email verified successfully.";
        setStatus("success");
        setMessage(msg);
        setTimeout(() => router.push("/login"), 1500);
      } catch (err: any) {
        setStatus("error");
        setMessage(err?.response?.data?.message || err?.message || "Verification failed.");
      }
    })();
  }, [token]);

  async function resend(e: React.FormEvent) {
    e.preventDefault();
    setResending(true);
    setMessage("");
    try {
      const res = await api.post("/auth/resend-verification", { email });
      setMessage(res.data?.message || "Verification email sent.");
    } catch (err: any) {
      setMessage(err?.response?.data?.message || err?.message || "Failed to resend.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-[80vh] md:min-h-[calc(100vh-140px)] flex items-center justify-center relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-neutral-900 via-black to-neutral-800">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(800px 400px at 0% 0%, var(--primary), transparent), radial-gradient(600px 300px at 100% 100%, var(--primary), transparent)" }} />
      </div>
      <div className="w-full max-w-md px-4">
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl border border-black/5 p-6 md:p-8 space-y-4">
          <h1 className="text-2xl md:text-3xl font-bold">Verify your email</h1>
          {status === "idle" && (
            <p className="text-sm text-gray-600">Open the verification link sent to your email. If you didn’t receive it, you can resend below.</p>
          )}
          {status === "verifying" && (
            <p className="text-sm text-gray-600">Verifying your email address...</p>
          )}
          {message && (
            <div className={`text-sm ${status === "error" ? "text-red-600" : "text-green-700"}`}>{message}</div>
          )}

          <div className="pt-2">
            <form onSubmit={resend} className="space-y-3">
              <label className="block text-sm font-medium">Resend verification</label>
              <input
                type="email"
                className="w-full border rounded-md px-3 py-2"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" disabled={resending} className="w-full bg-[var(--primary)] text-white px-4 py-2 rounded-md disabled:opacity-60">
                {resending ? "Sending..." : "Send verification email"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" /></div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
