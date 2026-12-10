import Link from "next/link";
import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Video,
} from "lucide-react";
import { Logo } from "@/components/layout/StoreHeader";
export function StoreFooter() {
  return (
    <footer className="hero-pattern text-lightgold">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-7 text-lightgold/70">
              From the sacred lotus ponds of VAIDHI ENTERPRISES to your table —
              honest, roasted makhana crafted in small batches and packed with
              care.
            </p>
            <div className="mt-5 flex gap-3">
              {[Share2, MessageCircle, Video].map((Icon, index) => (
                <span
                  key={index}
                  className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold transition hover:bg-gold hover:text-deep"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display text-lg text-cream">Explore</h3>
            <div className="mt-4 flex flex-col gap-2.5 text-sm">
              <Link href="/products" className="hover:text-gold">
                Shop all makhana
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
          <div>
            <h3 className="font-display text-lg text-cream">Customer care</h3>
            <div className="mt-4 flex flex-col gap-2.5 text-sm">
              <Link href="/account" className="hover:text-gold">
                My account
              </Link>
              <Link href="/privacy" className="hover:text-gold">
                Privacy policy
              </Link>
              <Link href="/terms" className="hover:text-gold">
                Terms & conditions
              </Link>
              <Link href="/shipping-returns" className="hover:text-gold">
                Shipping & returns
              </Link>
            </div>
          </div>
          <div>
            <h3 className="font-display text-lg text-cream">Visit & talk</h3>
            <div className="mt-4 space-y-3 text-sm text-lightgold/75">
              <p className="flex gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-gold" /> E/310 Naharpur
                Road, Gurugram
              </p>
              <p className="flex gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold" /> +91 9470432601
              </p>
              <p className="flex gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold" />{" "}
                enterprisesvaidhi@gmail.com
              </p>
            </div>
            <div className="mt-5 rounded-2xl border border-gold/20 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">
                100% natural
              </p>
              <p className="mt-1 text-sm text-cream">
                No preservatives · No artificial colours · Gluten free
              </p>
            </div>
          </div>
        </div>
        <div className="gold-divider my-8" />
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-lightgold/55 md:flex-row">
          <p>
            © {new Date().getFullYear()} VAIDHI ENTERPRISES Makhana Co. All
            rights reserved.
          </p>
          <p>
            FSSAI Lic. No. 10425820000123 · Made with care in Gurugram, India
          </p>
        </div>
      </div>
    </footer>
  );
}
