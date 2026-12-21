"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Coffee,
  CupSoda,
  Gift,
  HeartPulse,
  Leaf,
  PackageCheck,
  Sparkles,
  Soup,
  Truck,
  Wheat,
  Zap,
} from "lucide-react";
import { productService } from "@/services/productService";
import { ProductCard } from "@/components/products/ProductCard";
import { Button, SectionHeading } from "@/components/ui";

const testimonials = [
  {
    quote:
      "The crunch is unreal and the ingredients are exactly what I want in my children's snack drawer. The Imperial pack feels like a gift every time.",
    name: "Ananya Sharma",
    city: "Gurugram",
  },
  {
    quote:
      "Peri Peri Punch has replaced evening chips in our home. Light, flavourful and you can genuinely taste the quality of the makhana.",
    name: "Rohan Mehta",
    city: "Mumbai",
  },
  {
    quote:
      "Beautiful packaging, quick delivery and the jaggery caramel is divine. This is now my go-to festive gifting brand.",
    name: "Dr. Kavita Iyer",
    city: "Bengaluru",
  },
];

const banners = [
  "/images/banner/banner-1.webp",
  "/images/banner/banner-2.webp",
  "/images/banner/banner-3.webp",
  "/images/banner/banner-4.webp",
  "/images/banner/banner-5.webp",
];

const makhanaUses = [
  {
    icon: Leaf,
    title: "Dry Fruits Mix",
    text: "Roasted with almonds & cashews",
  },
  {
    icon: Coffee,
    title: "Chai & Coffee",
    text: "Crunchy companion for your cup",
  },
  {
    icon: CupSoda,
    title: "Drinks & Shakes",
    text: "Blend into smoothies & lassi",
  },
  {
    icon: Soup,
    title: "Kheer & Curries",
    text: "Cook with raw makhana",
  },
  {
    icon: Wheat,
    title: "Daliya & Porridge",
    text: "Light, wholesome breakfast",
  },
  {
    icon: Gift,
    title: "Travel & Gifting",
    text: "Pouches for the road & combos",
  },
];

function BannerSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full overflow-hidden">
      <div
        className="flex transition-transform duration-[1200ms] ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {banners.map((src, i) => (
          <Link
            key={src}
            href="/products"
            className="relative block w-full shrink-0"
            aria-label={`Banner ${i + 1}`}
          >
            <div className="relative h-[36svh] w-full sm:h-[48vh] md:h-[58vh] lg:h-[68vh]">
              <Image
                src={src}
                alt={`VAIDHI banner ${i + 1}`}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          </Link>
        ))}
      </div>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-4">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-6 bg-gold" : "w-2 bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [bestSelling, setBestSelling] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      productService.list({ limit: 100, sort: "newest" }),
      productService.categories(),
    ])
      .then(([allData, categoryData]) => {
        if (!active) return;
        const all = allData.products || [];
        const shuffled = [...all].sort(() => Math.random() - 0.5);
        const random30 = shuffled.slice(0, 30);

        setFeatured(random30);
        setBestSelling(random30);
        setCategories(
          (categoryData.categories || []).filter((c) => c.isActive),
        );
      })
      .catch(() => {
        if (active) {
          setFeatured([]);
          setBestSelling([]);
          setCategories([]);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <BannerSlider />

      <section className="border-b border-emerald/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-7 md:grid-cols-4 md:gap-8 md:py-10 lg:px-8">
          {[
            {
              icon: Leaf,
              title: "Farm direct",
              text: "Sourced from VAIDHI",
            },
            { icon: Award, title: "Premium grade", text: "Hand-sorted pearls" },
            {
              icon: Truck,
              title: "Free shipping",
              text: "On orders above ₹499",
            },
            {
              icon: PackageCheck,
              title: "Freshly packed",
              text: "Small batch roasting",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 md:gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-emerald md:h-14 md:w-14">
                <item.icon className="h-5 w-5 md:h-7 md:w-7" />
              </span>
              <div>
                <p className="text-sm font-bold text-emerald md:text-lg">
                  {item.title}
                </p>
                <p className="text-xs text-slate-600 md:text-base">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-12 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <SectionHeading
              align="left"
              eyebrow="The signature edit"
              title="Featured Products"
              description="Our most loved small-batch roasts, chosen for their exceptional crunch and flavour."
            />
            <Link
              href="/products"
              className="shrink-0 text-sm font-semibold text-emerald hover:text-brown"
            >
              View all products →
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-10 md:gap-4 lg:grid-cols-5">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </div>
      </section>

      {/* Goodness you can feel */}
      <section className="cream-pattern py-12 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brown">
              Goodness you can feel
            </p>
            <h2 className="mt-3 font-display text-2xl text-emerald sm:text-3xl md:text-4xl lg:text-5xl">
              An ancient superfood, made for modern life
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base md:leading-8">
              Makhana is naturally low in calories, gluten-free and rich in
              plant protein, magnesium and antioxidants — no shortcuts, no
              compromise.
            </p>
          </div>

          <div className="mt-10 grid items-center gap-6 md:mt-14 md:gap-10 lg:grid-cols-[1fr_auto_1fr]">
            {/* Left 3 use-cases */}
            <div className="grid gap-4 md:gap-8 sm:grid-cols-1">
              {makhanaUses.slice(0, 3).map((use) => (
                <div
                  key={use.title}
                  className="flex items-center gap-3 rounded-2xl border border-emerald/10 bg-white/70 p-3 md:gap-4 md:p-4 lg:flex-row-reverse lg:text-right"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald text-gold md:h-14 md:w-14">
                    <use.icon className="h-5 w-5 md:h-7 md:w-7" />
                  </span>
                  <div>
                    <h3 className="font-display text-base text-emerald md:text-lg">
                      {use.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 md:mt-1 md:text-sm">
                      {use.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Center image */}
            <div className="relative mx-auto h-[220px] w-[220px] overflow-hidden rounded-full border-[10px] border-emerald/10 bg-white shadow-xl sm:h-[300px] sm:w-[300px] sm:border-[14px] lg:h-[420px] lg:w-[420px]">
              <Image
                src="/images/beatuy-1.webp"
                alt="Bowl of makhana with dry fruits"
                fill
                sizes="(max-width: 640px) 220px, (max-width: 1024px) 300px, 420px"
                className="object-cover"
              />
            </div>

            {/* Right 3 use-cases */}
            <div className="grid gap-4 md:gap-8 sm:grid-cols-1">
              {makhanaUses.slice(3, 6).map((use) => (
                <div
                  key={use.title}
                  className="flex items-center gap-3 rounded-2xl border border-emerald/10 bg-white/70 p-3 md:gap-4 md:p-4"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald text-gold md:h-14 md:w-14">
                    <use.icon className="h-5 w-5 md:h-7 md:w-7" />
                  </span>
                  <div>
                    <h3 className="font-display text-base text-emerald md:text-lg">
                      {use.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 md:mt-1 md:text-sm">
                      {use.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary benefit pills */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 md:mt-14 md:gap-4 lg:grid-cols-4">
            {[
              {
                icon: Zap,
                title: "Protein-rich",
                text: "A satisfying plant-based snack for work and workouts.",
              },
              {
                icon: Leaf,
                title: "Light on you",
                text: "Low calorie, low fat and gentle on digestion.",
              },
              {
                icon: HeartPulse,
                title: "Heart friendly",
                text: "Naturally low in sodium with good magnesium.",
              },
              {
                icon: Sparkles,
                title: "Mindfully roasted",
                text: "Never deep-fried. Always small-batch cooked.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-emerald/10 bg-white p-4 shadow-sm md:p-5"
              >
                <span className="inline-grid h-9 w-9 place-items-center rounded-full bg-cream text-emerald md:h-10 md:w-10">
                  <item.icon className="h-4 w-4 md:h-5 md:w-5" />
                </span>
                <h3 className="mt-2 font-display text-base text-emerald md:mt-3 md:text-lg">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-600 md:text-sm md:leading-6">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-12 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="Community favourites"
            title="Our bestsellers"
            description="The pouches our customers reorder again and again."
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-10 md:gap-4 lg:grid-cols-5">
            {bestSelling.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </div>
      </section>

      <section className="hero-pattern py-12 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            light
            eyebrow="Words from our table"
            title="Loved across India"
          />
          <div className="mt-8 grid gap-4 md:mt-12 md:gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="rounded-2xl border border-gold/20 bg-white/5 p-5 md:p-7"
              >
                <div className="text-base tracking-widest text-gold md:text-lg">
                  ★★★★★
                </div>
                <blockquote className="mt-3 text-sm leading-7 text-lightgold/85 md:mt-4">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t border-gold/15 pt-4 md:mt-6">
                  <p className="font-display text-base text-cream md:text-lg">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gold">{testimonial.city}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-12 md:py-24">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-brown">
            Our promise
          </p>
          <h2 className="mt-3 font-display text-2xl leading-tight text-emerald sm:text-3xl md:mt-4 md:text-4xl lg:whitespace-nowrap lg:text-5xl">
            THE PRIDE OF MITHILANCHAL, BIHAR
          </h2>
          <p className="mt-3 font-display text-xl text-brown md:mt-4 md:text-3xl">
            The Authentic Taste of Mithila.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:mt-5 md:text-base md:leading-8">
            Every pack lists every ingredient. Every batch is roasted, tasted
            and sealed by people who care. If it isn&apos;t good enough for our
            family, it never reaches yours.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 md:mt-10 md:gap-4 lg:flex-nowrap">
            {[
              "100% Natural Ingredients",
              "12g Protein per 100g",
              "0 Artificial Additives",
            ].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-gold/40 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-emerald shadow-sm sm:text-xs md:gap-2 md:px-6 md:py-3 md:text-base"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-gold md:h-5 md:w-5" />
                {item}
              </span>
            ))}
          </div>
          <div className="mt-8 md:mt-10">
            <Link href="/products">
              <Button variant="gold" size="lg">
                Explore all products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
