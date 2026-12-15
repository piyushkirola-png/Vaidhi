"use client";
import Link from "next/link";
import { Boxes, Mail, Phone, Truck, Users } from "lucide-react";
import { BulkOrderForm } from "@/components/account/BulkOrderForm";
import { PageHero, SectionHeading } from "@/components/ui";

export default function BulkEnquiryPage() {
  return (
    <>
      <PageHero
        crumb="Bulk & wholesale"
        title="Bulk Enquiry"
        subtitle="Gifting, events, resellers or corporate orders — build your bulk cart in one go and we'll handle the rest."
      />

      <section className="bg-cream py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-4 lg:px-8">
          {[
            {
              icon: Boxes,
              title: "Tiered pricing",
              text: "Better rates on larger quantities.",
            },
            {
              icon: Truck,
              title: "Priority dispatch",
              text: "Bulk orders packed and shipped faster.",
            },
            {
              icon: Users,
              title: "Dedicated support",
              text: "A single point of contact for your order.",
            },
            {
              icon: Mail,
              title: "Custom packaging",
              text: "Branded boxes & gifting options on request.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-emerald/10 bg-white p-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-emerald">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-emerald">{item.title}</p>
                <p className="mt-1 text-sm text-slate-600">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="Build your order"
            title="Add multiple products in one go"
            description="Pick products and quantities below. They'll all be added to your cart together — then proceed to checkout as usual."
          />
          <div className="mt-10">
            <BulkOrderForm />
          </div>
        </div>
      </section>

      <section className="hero-pattern py-14">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">
            Need a custom quote?
          </p>
          <h2 className="mt-3 font-display text-3xl text-cream md:text-4xl">
            Talk to our bulk team
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-lightgold/80">
            For very large orders, custom branding or reseller pricing, reach
            out directly and we'll get back within 24 hours.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm text-lightgold">
            <a
              href="tel:+918882492576"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 hover:bg-gold hover:text-deep"
            >
              <Phone className="h-4 w-4" /> +91 8882492576
            </a>
            <a
              href="mailto:enterprisesvaidhi@gmail.com"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 hover:bg-gold hover:text-deep"
            >
              <Mail className="h-4 w-4" /> enterprisesvaidhi@gmail.com
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-semibold text-deep hover:bg-lightgold"
            >
              Contact page
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
