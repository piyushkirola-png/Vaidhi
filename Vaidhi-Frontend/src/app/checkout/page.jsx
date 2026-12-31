"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CreditCard,
  LockKeyhole,
  MapPin,
  Smartphone,
} from "lucide-react";
import { useApp } from "@/context/Providers";
import {
  Button,
  Input,
  PageHero,
  Select,
  Spinner,
  Textarea,
} from "@/components/ui";
import { api, formatPrice } from "@/utils/helpers";

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const states = [
  "Andhra Pradesh",
  "Assam",
  "Gurugram",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, notify, refreshCart } = useApp();
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [saveAddress, setSaveAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [shippingQuote, setShippingQuote] = useState(null);
  const [shippingError, setShippingError] = useState("");
  const [shippingLoading, setShippingLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    houseNo: "",
    street: "",
    addressLine: "",
    city: "",
    state: "Gurugram",
    pincode: "",
    notes: "",
  });

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?next=/checkout");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    void Promise.all([api.get("/api/cart"), api.get("/api/addresses")])
      .then(async ([cartData, addressData]) => {
        setCart(cartData);
        setAddresses(addressData.addresses);
        setForm((current) => ({
          ...current,
          fullName: current.fullName || user.name,
          email: current.email || user.email,
          phone: current.phone || user.phone || "",
        }));
        const saved = sessionStorage.getItem("makhana_coupon");
        if (saved && cartData.items.length) {
          const parsed = JSON.parse(saved);
          const result = await api.post("/api/coupons/validate", {
            code: parsed.code,
            subtotal: cartData.subtotal,
          });
          if (result.valid)
            setCoupon({ code: result.code, discount: result.discount });
        }
      })
      .catch((error) =>
        notify(
          error instanceof Error ? error.message : "Could not load checkout",
          "error",
        ),
      );
  }, [user, notify]);

  // Pass-through delivery charge: fetch from FShip whenever PIN/payment changes.
  useEffect(() => {
    if (!cart || !cart.items?.length || form.pincode.length !== 6) {
      setShippingQuote(null);
      setShippingError("");
      return;
    }
    let cancelled = false;
    setShippingLoading(true);
    api
      .post("/api/shipping/rate", {
        pincode: form.pincode,
        paymentMethod,
      })
      .then((q) => {
        if (cancelled) return;
        setShippingQuote(q);
        setShippingError("");
      })
      .catch((e) => {
        if (cancelled) return;
        setShippingQuote(null);
        setShippingError(
          e instanceof Error
            ? e.message
            : "Delivery charge unavailable for this PIN",
        );
      })
      .finally(() => {
        if (!cancelled) setShippingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cart, form.pincode, paymentMethod]);

  const idempotencyKey = useMemo(() => {
    if (typeof window === "undefined") return "";
    const signature = cart?.items?.length
      ? JSON.stringify({
          items: [...cart.items]
            .map((i) => [i.productId, i.quantity])
            .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
          subtotal: cart.subtotal,
        })
      : "empty";

    let key = sessionStorage.getItem("makhana_checkout_key");
    const prevSig = sessionStorage.getItem("makhana_checkout_sig");

    if (!key || prevSig !== signature) {
      key = `checkout-${crypto.randomUUID()}`;
      sessionStorage.setItem("makhana_checkout_key", key);
      sessionStorage.setItem("makhana_checkout_sig", signature);
    }
    return key;
  }, [cart]);

  function applyAddress(address) {
    setForm((current) => ({
      ...current,
      fullName: address.fullName,
      phone: address.phone,
      email: address.email || current.email,
      houseNo: address.houseNo || "",
      street: address.street,
      addressLine: address.addressLine || "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    }));
    notify("Address applied", "info");
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function finalizeSuccess(orderId) {
    sessionStorage.removeItem("makhana_coupon");
    sessionStorage.removeItem("makhana_checkout_key");
    sessionStorage.removeItem("makhana_checkout_sig");
    await refreshCart();
    router.push(`/account/orders/${orderId}?payment=success`);
  }

  async function handleRazorpay(payment, orderId) {
    const loaded = await loadScript(
      "https://checkout.razorpay.com/v1/checkout.js",
    );
    if (!loaded || !window.Razorpay)
      throw new Error("Could not load Razorpay checkout");
    const checkout = new window.Razorpay({
      key: payment.keyId,
      amount: payment.amount,
      currency: payment.currency,
      name: payment.merchantName,
      description: `Order ${payment.orderNumber}`,
      order_id: payment.gatewayOrderId,
      prefill: payment.prefill,
      notes: { order_number: payment.orderNumber },
      theme: { color: "#064E35" },
      handler: async (response) => {
        try {
          await api.post("/api/payments/razorpay/verify", {
            orderId,
            ...response,
          });
          notify("Payment successful. Your order is confirmed!");
          await finalizeSuccess(orderId);
        } catch (error) {
          notify(
            error instanceof Error
              ? error.message
              : "Payment verification failed. Contact support.",
            "error",
          );
          router.push(`/account/orders/${orderId}?payment=failed`);
        }
      },
      modal: {
        ondismiss: () => {
          notify(
            "Payment window closed. You can retry from your order page.",
            "info",
          );
          setSubmitting(false);
        },
      },
    });
    checkout.open();
  }

  async function handleCashfree(payment, orderId) {
    const loaded = await loadScript(
      "https://sdk.cashfree.com/js/v3/cashfree.js",
    );
    if (!loaded || !window.Cashfree)
      throw new Error("Could not load Cashfree checkout");
    const cashfree = window.Cashfree({
      mode:
        String(payment.environment) === "production" ? "production" : "sandbox",
    });
    await cashfree.checkout({
      paymentSessionId: String(payment.paymentSessionId),
      redirectTarget: "_modal",
    });
    const result = await api.post("/api/payments/cashfree/verify", {
      orderId,
      gatewayOrderId: payment.gatewayOrderId,
    });
    if (result.verified) {
      notify("Payment successful. Your order is confirmed!");
      await finalizeSuccess(orderId);
    } else {
      notify(
        result.message ||
          "Payment is not complete yet. Check your order status.",
        "info",
      );
      router.push(`/account/orders/${orderId}?payment=pending`);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!cart || cart.items.length === 0) return;
    if (!shippingQuote) {
      notify(
        shippingError || "Enter a valid PIN to calculate delivery charge",
        "error",
      );
      return;
    }
    setSubmitting(true);
    try {
      if (saveAddress) {
        await api.post("/api/addresses", {
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          houseNo: form.houseNo,
          street: form.street,
          addressLine: form.addressLine,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          isDefault: addresses.length === 0,
        });
      }
      const result = await api.post("/api/orders", {
        ...form,
        paymentMethod,
        couponCode: coupon?.code || "",
        idempotencyKey,
      });
      if (paymentMethod === "cod") {
        notify("Order placed successfully!");
        await finalizeSuccess(result.order.id);
        return;
      }
      if (result.gatewayError || !result.payment) {
        notify(
          `${result.gatewayError || "Payment could not start"} Your order is saved — retry payment from order details.`,
          "error",
        );
        router.push(`/account/orders/${result.order.id}?payment=failed`);
        return;
      }
      if (paymentMethod === "razorpay")
        await handleRazorpay(result.payment, result.order.id);
      else if (paymentMethod === "cashfree")
        await handleCashfree(result.payment, result.order.id);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not place order",
        "error",
      );
      setSubmitting(false);
    }
  }

  if (authLoading || !user || !cart)
    return <Spinner label="Preparing secure checkout…" />;
  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-emerald">
          Your cart is empty
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Add something delicious before checking out.
        </p>
        <Link href="/products" className="mt-6 inline-block">
          <Button>Shop makhana</Button>
        </Link>
      </div>
    );
  }

  const discount = coupon?.discount || 0;
  const isCodSelected = paymentMethod === "cod";
  const deliveryCharge = shippingQuote
    ? Number(shippingQuote.customerCharge)
    : 0;
  const codCharge =
    isCodSelected &&
    shippingQuote?.codCharge !== null &&
    shippingQuote?.codCharge !== undefined
      ? Number(shippingQuote.codCharge)
      : 0;
  const baseShipping = Math.max(0, deliveryCharge - codCharge);
  const total = Math.max(0, cart.subtotal - discount + deliveryCharge);

  return (
    <>
      <PageHero
        crumb="Almost yours"
        title="Secure checkout"
        subtitle="Your order is calculated and verified on our secure server."
      />
      <form
        onSubmit={(event) => void submit(event)}
        className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_400px] lg:px-8"
      >
        <div className="space-y-6">
          {addresses.length > 0 && (
            <section className="rounded-3xl border border-emerald/10 bg-white p-6">
              <h2 className="flex items-center gap-2 font-display text-xl text-emerald">
                <MapPin className="h-5 w-5 text-gold" /> Saved addresses
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((address) => (
                  <button
                    type="button"
                    key={address.id}
                    onClick={() => applyAddress(address)}
                    className="rounded-2xl border border-emerald/15 p-4 text-left text-sm transition hover:border-gold hover:bg-cream"
                  >
                    <p className="font-semibold text-emerald">
                      {address.fullName}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                      {address.houseNo} {address.street}, {address.city},{" "}
                      {address.state} – {address.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-emerald/10 bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl text-emerald">
              Delivery details
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input
                label="Full name"
                required
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                placeholder="Your full name"
              />
              <Input
                label="Mobile number"
                required
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="10-digit mobile"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Email address"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Input
                label="House / Flat number"
                value={form.houseNo}
                onChange={(e) => update("houseNo", e.target.value)}
                placeholder="e.g. B-204"
              />
              <Input
                label="Street / Locality"
                required
                value={form.street}
                onChange={(e) => update("street", e.target.value)}
                placeholder="Street or area"
              />
              <div className="sm:col-span-2">
                <Textarea
                  label="Complete address / Landmark"
                  value={form.addressLine}
                  onChange={(e) => update("addressLine", e.target.value)}
                  rows={2}
                  placeholder="Apartment, landmark or delivery instructions"
                />
              </div>
              <Input
                label="City"
                required
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                placeholder="City"
              />
              <Select
                label="State"
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
              >
                {states.map((state) => (
                  <option key={state}>{state}</option>
                ))}
              </Select>
              <Input
                label="PIN code"
                required
                value={form.pincode}
                onChange={(e) => update("pincode", e.target.value)}
                placeholder="6-digit PIN"
                pattern="[0-9]{6}"
                maxLength={6}
              />
              <Textarea
                label="Order notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows={2}
                placeholder="Anything we should know?"
              />
            </div>
            <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="h-4 w-4 accent-emerald"
              />
              Save this address for future orders
            </label>
          </section>

          <section className="rounded-3xl border border-emerald/10 bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl text-emerald">
              Payment method
            </h2>
            <div className="mt-5 space-y-3">
              {[
                {
                  id: "razorpay",
                  icon: Smartphone,
                  title: "UPI, cards & more — Razorpay",
                  text: "Pay securely with UPI, credit/debit card, netbanking or wallet",
                },
                {
                  id: "cod",
                  icon: Banknote,
                  title: "Cash on Delivery",
                  text: "Pay in cash when your makhana arrives",
                },
              ].map((method) => (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${paymentMethod === method.id ? "border-gold bg-cream" : "border-emerald/15 hover:border-emerald/40"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="mt-1 h-4 w-4 accent-emerald"
                  />
                  <method.icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald" />
                  <span>
                    <span className="block text-sm font-semibold text-emerald">
                      {method.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {method.text}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-3xl border border-emerald/10 bg-white p-6 card-shadow lg:sticky lg:top-36">
          <h2 className="font-display text-2xl text-emerald">Your order</h2>
          <div className="mt-5 max-h-64 space-y-3 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-emerald text-[10px] text-white">
                    {item.quantity}
                  </span>
                </div>
                <p className="flex-1 text-xs font-medium leading-5 text-emerald">
                  {item.name}
                </p>
                <p className="text-xs font-semibold text-emerald">
                  {formatPrice(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>
          <div className="gold-divider my-5" />
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>
            <div className="flex items-start justify-between text-slate-600">
              <div>
                <span>Delivery</span>
                {isCodSelected && codCharge > 0 && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Shipping {formatPrice(baseShipping)} + COD{" "}
                    {formatPrice(codCharge)}
                  </p>
                )}
              </div>
              <span>
                {shippingLoading
                  ? "Calculating…"
                  : shippingError
                    ? "—"
                    : shippingQuote
                      ? formatPrice(deliveryCharge)
                      : "Enter PIN"}
              </span>
            </div>
            {coupon && (
              <div className="flex justify-between text-emerald">
                <span>Coupon ({coupon.code})</span>
                <span>− {formatPrice(discount)}</span>
              </div>
            )}
          </div>
          {shippingError && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">
              {shippingError}
            </p>
          )}
          <div className="mt-5 flex items-end justify-between">
            <span className="font-semibold text-emerald">Total payable</span>
            <span className="text-2xl font-bold text-emerald">
              {formatPrice(total)}
            </span>
          </div>
          <Button
            type="submit"
            size="lg"
            loading={submitting}
            disabled={!shippingQuote || shippingLoading}
            className="mt-6 w-full"
          >
            <LockKeyhole className="h-4 w-4" />
            {paymentMethod === "cod"
              ? "Place COD order"
              : `Pay ${formatPrice(total)}`}
          </Button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] leading-5 text-slate-500">
            <CreditCard className="h-3.5 w-3.5" /> Delivery is charged at the
            actual courier rate. Payments are verified on our server.
          </p>
        </aside>
      </form>
    </>
  );
}
