"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "../lib/api";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role?: string | null;
};

export function useAuth(options?: { requireAuth?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMe = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      if (!token) {
        setUser(null);
        return;
      }
      const res = await api.get("/auth/me");
      setUser(res.data?.data || res.data || null);
    } catch (err: any) {
      setUser(null);
      setError(err?.response?.data?.message || err?.message || "Auth error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "auth_token") fetchMe();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [fetchMe]);

  useEffect(() => {
    if (!loading && options?.requireAuth && !user) {
      router.replace(`/login?next=${encodeURIComponent("/account")}`);
    }
  }, [loading, options?.requireAuth, router, user]);

  const logout = useCallback(() => {
    try { localStorage.removeItem("auth_token"); } catch {}
    setUser(null);
    router.replace("/login");
  }, [router]);

  return { user, loading, error, isAuthed: !!user, logout, refresh: fetchMe };
}
