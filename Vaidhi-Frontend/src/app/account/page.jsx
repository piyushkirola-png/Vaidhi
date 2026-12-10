"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Heart,
  MapPin,
  Package,
  Plus,
  Trash2,
  UserRound,
  Boxes,
} from "lucide-react";
import { useApp } from "@/context/Providers";
import { Button, Input, PageHero, Spinner } from "@/components/ui";
import { BulkOrderForm } from "@/components/account/BulkOrderForm";
import { api } from "@/utils/helpers";

const blankAddress = {
  fullName: "",
  phone: "",
  email: "",
  houseNo: "",
  street: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, authLoading, refreshSession, notify } = useApp();
  const [profile, setProfile] = useState({ name: "", phone: "", email: "" });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(blankAddress);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("profile");
  const load = useCallback(async () => {
    try {
      const data = await api.get("/api/profile");
      setProfile({
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone || "",
      });
      setAddresses(data.addresses);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not load profile",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [notify]);
  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?next=/account");
  }, [authLoading, user, router]);
  useEffect(() => {
    if (user) void load();
  }, [user, load]);
  async function saveProfile(event) {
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
      notify("Profile updated");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not update profile",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }
  async function addAddress(event) {
    event.preventDefault();
    try {
      await api.post("/api/addresses", addressForm);
      setAddressForm(blankAddress);
      setShowAddressForm(false);
      notify("Address saved");
      await load();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not save address",
        "error",
      );
    }
  }
  async function removeAddress(id) {
    await api.delete(`/api/addresses?id=${id}`);
    setAddresses((current) => current.filter((address) => address.id !== id));
    notify("Address removed", "info");
  }
  if (authLoading || loading) return <Spinner label="Loading your profile…" />;
  return (
    <>
      <PageHero
        crumb="Your account"
        title="My profile"
        subtitle="Manage your details, addresses and preferences."
      />
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Link
            href="/account/orders"
            className="flex flex-col items-center gap-2 rounded-2xl border border-emerald/10 bg-white p-4 text-sm text-emerald transition hover:border-gold"
          >
            <Package className="h-5 w-5 text-gold" /> My orders
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab("bulk")}
            className={`flex flex-col items-center gap-2 rounded-2xl border bg-white p-4 text-sm transition ${
              activeTab === "bulk"
                ? "border-gold text-brown"
                : "border-emerald/10 text-emerald hover:border-gold"
            }`}
          >
            <Boxes className="h-5 w-5 text-gold" /> Bulk order
          </button>
          <Link
            href="/wishlist"
            className="flex flex-col items-center gap-2 rounded-2xl border border-emerald/10 bg-white p-4 text-sm text-emerald transition hover:border-gold"
          >
            <Heart className="h-5 w-5 text-gold" /> Wishlist
          </Link>
          <Link
            href="/cart"
            className="flex flex-col items-center gap-2 rounded-2xl border border-emerald/10 bg-white p-4 text-sm text-emerald transition hover:border-gold"
          >
            <UserRound className="h-5 w-5 text-gold" /> My cart
          </Link>
        </div>

        {activeTab === "bulk" ? (
          <div className="mb-8">
            <BulkOrderForm />
          </div>
        ) : null}
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-3xl border border-emerald/10 bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl text-emerald">
              Personal details
            </h2>
            <form
              onSubmit={(event) => void saveProfile(event)}
              className="mt-6 space-y-4"
            >
              <Input
                label="Full name"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                required
              />
              <Input
                label="Email address"
                value={profile.email}
                disabled
                className="!bg-slate-50"
              />
              <Input
                label="Mobile number"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
              />
              <div className="gold-divider my-2" />
              <p className="text-sm font-medium text-emerald">
                Change password
              </p>
              <Input
                label="Current password"
                type="password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    currentPassword: e.target.value,
                  })
                }
              />
              <Input
                label="New password"
                type="password"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                minLength={6}
              />
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
            </form>
          </section>
          <section className="rounded-3xl border border-emerald/10 bg-white p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-emerald">Addresses</h2>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAddressForm((value) => !value)}
              >
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
            {showAddressForm && (
              <form
                onSubmit={(event) => void addAddress(event)}
                className="mt-5 space-y-3 rounded-2xl bg-cream p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Full name"
                    required
                    value={addressForm.fullName}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        fullName: e.target.value,
                      })
                    }
                  />
                  <Input
                    label="Phone"
                    required
                    value={addressForm.phone}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, phone: e.target.value })
                    }
                  />
                </div>
                <Input
                  label="Email"
                  type="email"
                  value={addressForm.email}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, email: e.target.value })
                  }
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="House / Flat"
                    value={addressForm.houseNo}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        houseNo: e.target.value,
                      })
                    }
                  />
                  <Input
                    label="Street / Locality"
                    required
                    value={addressForm.street}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, street: e.target.value })
                    }
                  />
                </div>
                <Input
                  label="Complete address"
                  value={addressForm.addressLine}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      addressLine: e.target.value,
                    })
                  }
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label="City"
                    required
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                  />
                  <Input
                    label="State"
                    required
                    value={addressForm.state}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, state: e.target.value })
                    }
                  />
                  <Input
                    label="PIN"
                    required
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={addressForm.pincode}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        pincode: e.target.value,
                      })
                    }
                  />
                </div>
                <Button type="submit" size="sm">
                  Save address
                </Button>
              </form>
            )}
            <div className="mt-5 space-y-3">
              {addresses.length === 0 && !showAddressForm && (
                <p className="rounded-2xl border border-dashed border-emerald/20 p-6 text-center text-sm text-slate-500">
                  No saved addresses yet.
                </p>
              )}
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className="rounded-2xl border border-emerald/10 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold text-emerald">
                        <MapPin className="h-4 w-4 text-gold" />{" "}
                        {address.fullName}
                        {address.isDefault && (
                          <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] text-brown">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-600">
                        {address.houseNo} {address.street},{" "}
                        {address.addressLine && `${address.addressLine}, `}
                        {address.city}, {address.state} – {address.pincode}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {address.phone}
                      </p>
                    </div>
                    <button
                      onClick={() => void removeAddress(address.id)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
