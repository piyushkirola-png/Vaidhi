"use client";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, Input, Spinner } from "@/components/ui";
import { api } from "@/utils/helpers";
import { useApp } from "@/context/Providers";
export default function AdminProfilePage() {
  const { notify, refreshSession } = useApp();
  const [profile, setProfile] = useState({ name: "", email: "", phone: "" });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    void api.get("/api/profile").then((data) => {
      setProfile({
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone || "",
      });
      setLoading(false);
    });
  }, []);
  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch("/api/profile", {
        name: profile.name,
        phone: profile.phone,
        currentPassword: passwords.currentPassword || undefined,
        newPassword: passwords.newPassword || undefined,
      });
      setPasswords({ currentPassword: "", newPassword: "" });
      await refreshSession();
      notify("Admin profile updated");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not update profile",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }
  if (loading) return <Spinner label="Loading profile…" />;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-brown">
          Account
        </p>
        <h1 className="mt-1 font-display text-3xl text-emerald">
          Admin profile
        </h1>
      </div>
      <form
        onSubmit={(event) => void save(event)}
        className="max-w-2xl rounded-2xl border border-emerald/10 bg-white p-6 md:p-8"
      >
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-emerald/5 p-4">
          <ShieldCheck className="h-6 w-6 text-emerald" />
          <div>
            <p className="text-sm font-semibold text-emerald">
              Administrator access
            </p>
            <p className="text-xs text-slate-500">
              This account can manage products, orders, customers and settings.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <Input
            label="Name"
            required
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
          <Input
            label="Email"
            value={profile.email}
            disabled
            className="!bg-slate-50"
          />
          <Input
            label="Phone"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
          <div className="gold-divider" />
          <Input
            label="Current password"
            type="password"
            value={passwords.currentPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, currentPassword: e.target.value })
            }
          />
          <Input
            label="New password"
            type="password"
            minLength={6}
            value={passwords.newPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, newPassword: e.target.value })
            }
          />
        </div>
        <Button type="submit" loading={saving} className="mt-6">
          Save changes
        </Button>
      </form>
    </div>
  );
}
