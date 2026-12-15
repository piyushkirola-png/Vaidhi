import Image from "next/image";
import Link from "next/link";
import { Award, HeartHandshake, Leaf, ShieldCheck, Users } from "lucide-react";
import { Badge, Button, PageHero, SectionHeading } from "@/components/ui";

export const metadata = { title: "Our Story" };

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumb="Our story"
        title="Our Story – VAIDHI"
        subtitle="VAIDHI started with a simple dream – to bring good things into every home."
      />

      {/* Our Story – VAIDHI */}
      <section className="bg-cream py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <h2 className="mt-4 font-display text-3xl leading-tight text-emerald md:text-4xl lg:text-5xl">
            VAIDHI started with a simple dream – to bring good things into every
            home
          </h2>
          <div className="mx-auto mt-6 max-w-2xl space-y-4 text-base leading-8 text-slate-600">
            <p>
              VAIDHI is an Indian consumer brand built on a vision of bringing
              quality, authenticity and trust to everyday life.
            </p>
            <p>
              At VAIDHI, we believe that quality is not just a promise; it is a
              responsibility.
            </p>
          </div>
          <p className="mt-8 font-display text-xl tracking-wide text-brown md:text-2xl">
            VAIDHI – MADE WITH LOVE, BUILT ON TRUST
          </p>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-2 lg:px-8">
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-[28px] border border-gold/40">
            <Image
              src="/images/about-farm.jpg"
              alt="VAIDHI ENTERPRISES lotus ponds"
              fill
              sizes="50vw"
              className="object-cover"
            />
          </div>
          <div>
            <SectionHeading
              align="left"
              eyebrow="Where we began"
              title="A pond. A harvest. A promise."
            />
            <div className="mt-6 space-y-4 text-sm leading-8 text-slate-600">
              <p>
                In the quiet wetlands of VAIDHI ENTERPRISES, lotus seeds have
                been gathered for centuries. Our family has worked these ponds
                for four generations, learning from the water, the seasons and
                the women who sort each pearl by hand.
              </p>
              <p>
                VAIDHI ENTERPRISES began with a simple frustration: the makhana
                available in cities was either stale, over-seasoned or stripped
                of its story. We set out to change that — buying directly from
                farming families, roasting in small batches and packing close to
                the source.
              </p>
              <p>
                Today, every pouch carries that same promise: real ingredients,
                fair value for our growers and a crunch worthy of your chai
                break.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications & Badges */}
      <section className="border-y border-emerald/10 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald/10 bg-cream/50 p-6 text-center">
              <ShieldCheck className="mb-3 h-10 w-10 text-emerald" />
              <h3 className="font-display text-xl text-emerald">
                FSSAI Certified
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Lic. No: 20826005001195
              </p>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald/10 bg-cream/50 p-6 text-center">
              <Leaf className="mb-3 h-10 w-10 text-emerald" />
              <h3 className="font-display text-xl text-emerald">
                100% Natural
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                No preservatives, no GMO, gluten-free.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald/10 bg-cream/50 p-6 text-center">
              <Award className="mb-3 h-10 w-10 text-emerald" />
              <h3 className="font-display text-xl text-emerald">
                Premium Grade
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Hand-sorted Suta grade pearls.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="hero-pattern py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionHeading
            light
            eyebrow="What guides us"
            title="Four values, one honest snack"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Leaf,
                title: "Purity first",
                text: "Whole ingredients you can recognise. Nothing hidden, nothing artificial.",
              },
              {
                icon: Users,
                title: "Farmer dignity",
                text: "Direct sourcing and fair prices for the families who grow our makhana.",
              },
              {
                icon: Award,
                title: "Uncompromising quality",
                text: "Hand-sorted grades, small-batch roasting and freshness sealed in.",
              },
              {
                icon: HeartHandshake,
                title: "Care in every pack",
                text: "From our family to yours — support that treats you like a person.",
              },
            ].map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-gold/20 bg-white/5 p-7"
              >
                <value.icon className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-xl text-cream">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-lightgold/70">
                  {value.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Team */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <SectionHeading
            eyebrow="The people behind the crunch"
            title="Meet our team"
          />
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald/10 bg-cream/30 p-6 text-center">
              <h3 className="font-display text-2xl text-emerald">Rakesh Raj</h3>
              <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-brown">
                Founder &amp; CEO
              </p>
            </div>
            <div className="rounded-2xl border border-emerald/10 bg-cream/30 p-6 text-center">
              <h3 className="font-display text-2xl text-emerald">
                Rika Kumari
              </h3>
              <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-brown">
                Executive Operations Manager
              </p>
            </div>
          </div>
          <div className="mt-8 rounded-2xl border border-emerald/10 bg-cream p-6 text-center">
            <h3 className="font-display text-xl text-emerald">
              Production Address
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              VILL- BANKIPUR, POST- KISHANPUR
              <br />
              PS- KALYANPUR, DIST- SAMASTIPUR
              <br />
              PIN CODE- 848301
            </p>
          </div>
        </div>
      </section>

      <section className="bg-cream py-16 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-xs uppercase tracking-[0.3em] text-brown">
            Taste the difference
          </p>
          <h2 className="mt-3 font-display text-4xl text-emerald">
            Your new favourite snack is waiting
          </h2>
          <Link href="/products" className="mt-8 inline-block">
            <Button size="lg">Explore the collection</Button>
          </Link>
        </div>
      </section>
    </>
  );
}
