"use client";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export default function ProfilePage() {
  const { user, loading: authLoading, refresh } = useAuth({ requireAuth: true });
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await api.get("/auth/me");
        setProfile(res.data?.data || res.data || null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (authLoading || loading) return <div className="py-6">Loading profile...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Profile</h1>
      {!profile ? (
        <div className="text-sm">No profile found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <div className="text-sm text-gray-500">Full name</div>
            <div className="font-medium">{profile.name || "-"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Email</div>
            <div className="font-medium">{profile.email || "-"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Phone</div>
            <div className="font-medium">{profile.phone || "-"}</div>
          </div>
        </div>
      )}
      <div className="text-sm text-gray-600">Profile editing coming soon. For now, you can change your password in Security.</div>
    </div>
  );
}
