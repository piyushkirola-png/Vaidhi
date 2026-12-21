"use client";
import { useState } from "react";
import { Mail, MapPin, Phone, Send, MessageCircle } from "lucide-react";
import { Button, Input, PageHero, Select, Textarea } from "@/components/ui";
import { api } from "@/utils/helpers";
import { useApp } from "@/context/Providers";

const senderOptions = [
  { value: "customer", label: "Customer" },
  { value: "seller", label: "Seller" },
  { value: "bulk_buyer", label: "Bulk Buyer" },
  { value: "distributor", label: "Distributor" },
  { value: "other", label: "Other" },
];

export default function ContactPage() {
  const { notify } = useApp();
  const [form, setForm] = useState({
    senderType: "customer",
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post("/api/contact", form);
      notify("Message received. We'll get back to you within 24 hours.");
      setForm({
        senderType: "customer",
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not send message",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHero
        crumb="We're here to help"
        title="Contact us"
        subtitle="Questions about an order, sourcing or gifting? Write to us — a real person will reply."
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1fr_1.3fr] lg:px-8">
        <div>
          <h2 className="font-display text-3xl text-emerald">
            Let's talk makhana
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Our care team is available Monday to Saturday, 9:00 AM – 6:00 PM
            IST.
          </p>

          <div className="mt-8 space-y-5">
            {[
              {
                icon: Phone,
                title: "Order Related Enquiry",
                text: "Himanshu Kumar: +91 8882492576, +91 7859022259",
              },
              {
                icon: Mail,
                title: "Email us",
                text: "enterprisesvaidhi@gmail.com",
              },
              {
                icon: MapPin,
                title: "Production Address",
                text: "Vill- Bankipur, Post- Kishanpur, PS- Kalyanpur, Dist- Samastipur, Pin- 848301",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-emerald/10 bg-white p-5"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-emerald">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-emerald">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-emerald/10 bg-emerald/5 p-5 text-sm text-slate-600">
            <p className="mb-1 flex items-center gap-2 font-semibold text-emerald">
              <MessageCircle className="h-4 w-4" /> Customer Feedback
            </p>
            <p>
              Please feel free to give us a chance to help, answer your queries,
              and work on your feedback.
            </p>
          </div>
        </div>

        <form
          onSubmit={(event) => void submit(event)}
          className="card-shadow h-fit rounded-3xl border border-emerald/10 bg-white p-6 md:p-8"
        >
          <h2 className="font-display text-2xl text-emerald">Send a message</h2>

          <div className="mt-5">
            <Select
              label="You are"
              value={form.senderType}
              onChange={(e) => setForm({ ...form, senderType: e.target.value })}
            >
              {senderOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Your name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Phone (optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Textarea
                label="How can we help?"
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us a little more…"
                minLength={10}
              />
            </div>
          </div>
          <Button
            type="submit"
            loading={loading}
            size="lg"
            className="mt-6 w-full sm:w-auto"
          >
            <Send className="h-4 w-4" /> Send message
          </Button>
        </form>
      </div>
    </>
  );
}
