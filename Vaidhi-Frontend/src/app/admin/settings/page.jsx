"use client";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Input, Spinner, Textarea } from "@/components/ui";
import { api } from "@/utils/helpers";
import { useApp } from "@/context/Providers";
const fields = [
  { key: "store_name", label: "Store name" },
  { key: "support_email", label: "Support email" },
  { key: "support_phone", label: "Support phone" },
  { key: "free_shipping_threshold", label: "Free shipping threshold (₹)" },
  { key: "announcement", label: "Announcement bar text" },
  { key: "store_address", label: "Store address" },
];
export default function AdminSettingsPage() {
  const { notify } = useApp();
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    void api.get("/api/admin/settings").then((data) => {
      setValues(data.settings);
      setLoading(false);
    });
  }, []);
  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/admin/settings", { values });
      notify("Website settings saved");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not save settings",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }
  if (loading) return <Spinner label="Loading settings…" />;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-brown">
          Configuration
        </p>
        <h1 className="mt-1 font-display text-3xl text-emerald">
          Website settings
        </h1>
      </div>
      <form
        onSubmit={(event) => void save(event)}
        className="max-w-3xl rounded-2xl border border-emerald/10 bg-white p-6 md:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <Input
              key={field.key}
              label={field.label}
              value={values[field.key] || ""}
              onChange={(e) =>
                setValues({ ...values, [field.key]: e.target.value })
              }
            />
          ))}
          <div className="sm:col-span-2">
            <Textarea
              label="Brand story footer text"
              rows={3}
              value={values.footer_story || ""}
              onChange={(e) =>
                setValues({ ...values, footer_story: e.target.value })
              }
            />
          </div>
        </div>
        <div className="mt-6 rounded-xl bg-cream p-4 text-xs leading-6 text-slate-600">
          Payment credentials are never stored in the database or shown here.
          Configure Razorpay and Cashfree secrets in the backend environment
          only.
        </div>
        <Button type="submit" loading={saving} className="mt-6">
          <Save className="h-4 w-4" /> Save settings
        </Button>
      </form>
    </div>
  );
}
