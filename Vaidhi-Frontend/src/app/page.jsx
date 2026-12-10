"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Leaf,
  PackageCheck,
  Sparkles,
  Truck,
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

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [bestSelling, setBestSelling] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      productService.list({ featured: "true", limit: 4 }),
      productService.list({
        bestSelling: "true",
        sort: "popularity",
        limit: 4,
      }),
      productService.categories(),
    ])
      .then(([featuredData, bestData, categoryData]) => {
        if (!active) return;
        setFeatured(featuredData.products || []);
        setBestSelling(bestData.products || []);
        setCategories(
          (categoryData.categories || []).filter(
            (category) => category.isActive,
          ),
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
      <section className="hero-pattern relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/5 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-lightgold">
              <Sparkles className="h-3.5 w-3.5 text-gold" /> The pride of VAIDHI
              ENTERPRISES
            </div>
            <h1 className="font-display text-5xl leading-[1.06] text-cream md:text-6xl lg:text-7xl">
              Pure. Light.
              <br />
              <span className="gold-text">Luxuriously Indian.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-lightgold/80">
              Handpicked lotus seeds, slow-roasted in small batches. A snack
              that has nourished India for centuries — now crafted for the way
              you live today.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/products">
                <Button variant="gold" size="lg">
                  Shop the collection <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/about">
                <Button
                  variant="cream"
                  size="lg"
                  className="!bg-transparent !text-cream !border-gold/40 hover:!bg-white/5"
                >
                  Our story
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-8 border-t border-gold/15 pt-7">
              {[
                ["100%", "Natural ingredients"],
                ["12g", "Protein per 100g"],
                ["0", "Artificial anything"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl text-gold">{value}</p>
                  <p className="mt-1 text-xs text-lightgold/60">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="absolute -inset-4 rounded-[220px_220px_28px_28px] border border-gold/25" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[200px_200px_24px_24px] border-2 border-gold/50 shadow-2xl">
              <Image
                src="/images/hero-makhana.jpg"
                alt="Premium makhana in a brass bowl"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 520px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/50 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 -left-3 rounded-2xl border border-gold/30 bg-cream px-5 py-4 shadow-xl md:-left-10">
              <p className="text-[10px] uppercase tracking-[0.25em] text-brown">
                Farm to pack
              </p>
              <p className="mt-1 font-display text-lg text-emerald">
                VAIDHI ENTERPRISES, Gurugram
              </p>
            </div>
            <div className="absolute -right-3 top-16 rounded-2xl bg-gold px-5 py-4 text-center shadow-xl md:-right-8">
              <p className="font-display text-2xl text-deep">4.9★</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-deep/70">
                Loved by 2,000+
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="border-b border-emerald/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-7 md:grid-cols-4 lg:px-8">
          {[
            {
              icon: Leaf,
              title: "Farm direct",
              text: "Sourced from VAIDHI ENTERPRISES",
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
            <div key={item.title} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-emerald">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-emerald">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="cream-pattern py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="Our collections"
            title="A flavour for every ritual"
            description="From quiet morning chai to festive gifting, discover makhana made with intention."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative h-80 overflow-hidden rounded-2xl"
              >
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-emerald/20 text-4xl">
                    🪷
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-gold">
                    {category.productCount} products
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-cream">
                    {category.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-lightgold/75">
                    {category.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold">
                    Explore{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex flex-col items-end justify-between gap-6 md:flex-row">
            <SectionHeading
              align="left"
              eyebrow="The signature edit"
              title="Featured makhana"
              description="Our most loved small-batch roasts, chosen for their exceptional crunch and flavour."
            />
            <Link
              href="/products"
              className="shrink-0 text-sm font-semibold text-emerald hover:text-brown"
            >
              View all products →
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      <section className="bg-emerald py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center md:flex-row md:text-left lg:px-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">
              A warm welcome
            </p>
            <h2 className="mt-2 font-display text-3xl text-cream md:text-4xl">
              Enjoy 10% off your first order
            </h2>
            <p className="mt-2 text-sm text-lightgold/75">
              Use code <span className="font-bold text-gold">WELCOME10</span> at
              checkout. Minimum order ₹299.
            </p>
          </div>
          <Link href="/products">
            <Button variant="gold" size="lg">
              Begin shopping
            </Button>
          </Link>
        </div>
      </section>
      k
      <section className="cream-pattern py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-2 lg:px-8">
          <div className="relative">
            <div className="relative aspect-[4/3.6] overflow-hidden rounded-[28px] border border-gold/40">
              <Image
                src="/images/about-farm.jpg"
                alt="Lotus ponds of VAIDHI ENTERPRISES"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 right-6 max-w-[220px] rounded-2xl bg-deep p-5 shadow-xl">
              <p className="font-display text-3xl text-gold">3</p>
              <p className="mt-1 text-xs leading-5 text-lightgold/80">
                generations of makhana wisdom, from pond to pack
              </p>
            </div>
          </div>
          <div>
            <SectionHeading
              align="left"
              eyebrow="Goodness you can feel"
              title="An ancient superfood, made for modern life"
              description="Makhana is naturally low in calories, gluten-free and rich in plant protein, magnesium and antioxidants. We keep it that way — no shortcuts, no compromise."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                [
                  "Protein-rich",
                  "A satisfying plant-based snack for work and workouts.",
                ],
                [
                  "Light on you",
                  "Low calorie, low fat and gentle on digestion.",
                ],
                [
                  "Heart friendly",
                  "Naturally low in sodium with good magnesium.",
                ],
                [
                  "Mindfully roasted",
                  "Never deep-fried. Always small-batch cooked.",
                ],
              ].map(([title, text]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-emerald/10 bg-white/70 p-5"
                >
                  <span className="text-gold">✦</span>
                  <h3 className="mt-2 font-display text-lg text-emerald">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    {text}
                  </p>
                </div>
              ))}
            </div>
            <Link href="/about" className="mt-8 inline-block">
              <Button variant="outline">
                Discover our sourcing <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="Community favourites"
            title="Our bestsellers"
            description="The pouches our customers reorder again and again."
          />
          <div className="mt-10 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {bestSelling.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      <section className="hero-pattern py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            light
            eyebrow="Words from our table"
            title="Loved across India"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="rounded-2xl border border-gold/20 bg-white/5 p-7"
              >
                <div className="text-lg tracking-widest text-gold">★★★★★</div>
                <blockquote className="mt-4 text-sm leading-7 text-lightgold/85">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-gold/15 pt-4">
                  <p className="font-display text-lg text-cream">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gold">{testimonial.city}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-cream py-14">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-brown">
            Our promise
          </p>
          <h2 className="mt-3 font-display text-3xl text-emerald md:text-4xl">
            Nothing to hide. Everything to savour.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            Every pack lists every ingredient. Every batch is roasted, tasted
            and sealed by people who care. If it isn’t good enough for our
            family, it never reaches yours.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 text-xs font-semibold text-emerald">
            {[
              "FSSAI certified",
              "No palm oil",
              "No MSG",
              "Recyclable packaging",
              "Women-led sourcing",
            ].map((item) => (
              <span
                key={item}
                className="rounded-full border border-emerald/20 bg-white px-4 py-2"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
