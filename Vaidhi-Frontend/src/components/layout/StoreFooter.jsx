import Link from "next/link";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { Logo } from "@/components/layout/StoreHeader";

function WhatsAppIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

export function StoreFooter() {
  return (
    <footer className="hero-pattern text-lightgold">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8 md:py-14">
        <div className="grid gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-12">
          {/* Brand + social */}
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-7 text-lightgold/70 md:mt-5">
              From the sacred lotus ponds of Mithilanchal, Bihar to your table —
              honest, roasted makhana crafted in small batches and packed with
              care.
            </p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold md:mt-4 md:text-xs md:tracking-[0.2em]">
              100% natural · No preservatives · Gluten free
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 md:mt-5 md:gap-3">
              <a
                href="https://wa.me/919470432601"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold transition hover:bg-gold hover:text-deep"
              >
                <WhatsAppIcon />
              </a>
              <a
                href="https://www.instagram.com/vaidhimakhanaofficial?jplx=NXA1eGV3NmcwbDd6"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold transition hover:bg-gold hover:text-deep"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://www.facebook.com/share/1FUb7WeXD2/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold transition hover:bg-gold hover:text-deep"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold transition hover:bg-gold hover:text-deep"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg text-cream">Explore</h3>
            <div className="mt-3 flex flex-col gap-2 text-sm md:mt-4 md:gap-2.5">
              <Link href="/products" className="hover:text-gold">
                Shop all products
              </Link>
              <Link
                href="/products?bestSelling=true"
                className="hover:text-gold"
              >
                Bestsellers
              </Link>
              <Link href="/about" className="hover:text-gold">
                Our story
              </Link>
              <Link href="/contact" className="hover:text-gold">
                Contact us
              </Link>
            </div>
          </div>

          {/* Customer care */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg text-cream">Customer care</h3>
            <div className="mt-3 flex flex-col gap-2 text-sm md:mt-4 md:gap-2.5">
              <Link href="/account" className="hover:text-gold">
                My account
              </Link>
              <Link href="/shipping-returns" className="hover:text-gold">
                Shipping &amp; returns
              </Link>
            </div>
          </div>

          {/* Visit & talk */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-lg text-cream">
              Visit &amp; talk
            </h3>
            <div className="mt-3 space-y-2.5 text-sm text-lightgold/75 md:mt-4 md:space-y-3">
              <p className="flex gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-gold" /> E/310 Naharpur
                Road, Gurugram
              </p>
              <p className="flex gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold" /> +91 9470432601
              </p>
              <p className="flex gap-3 break-all">
                <Mail className="h-4 w-4 shrink-0 text-gold" />{" "}
                enterprisesvaidhi@gmail.com
              </p>
            </div>
          </div>
        </div>

        <div className="gold-divider my-6 md:my-8" />
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-lightgold/55 md:flex-row">
          <p>
            © {new Date().getFullYear()} VAIDHI ENTERPRISES. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
            <Link href="/terms" className="hover:text-gold">
              Terms &amp; conditions
            </Link>
            <Link href="/privacy" className="hover:text-gold">
              Privacy policy
            </Link>
          </div>
        </div>

        {/* Centered legal block */}
        <div className="gold-divider my-6 md:my-8" />
        <div className="space-y-2 text-center md:space-y-3">
          <p className="text-[10px] uppercase tracking-[0.25em] text-gold md:text-xs">
            Marketed and Packed By
          </p>
          <p className="font-display text-lg text-cream md:text-xl">
            VAIDHI ENTERPRISES
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.25em] text-gold md:mt-4 md:text-xs">
            Production &amp; Processing Address
          </p>
          <address className="text-xs not-italic leading-6 text-lightgold/80 md:text-sm">
            Village: Bankipur, Post Office: Kishanpur, Police Station:
            Kalyanpur, District: Samastipur, PIN Code: 848301, State: Bihar,
            Country: India
          </address>
          <p className="text-[10px] text-lightgold/55 md:text-xs">
            FSSAI Lic. No. 10425820000123
          </p>
        </div>
      </div>
    </footer>
  );
}
