"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useApp } from "@/context/Providers";
import { classNames } from "@/utils/helpers";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <Image
        src="/logo.png"
        alt="VAIDHI ENTERPRISES"
        width={40}
        height={40}
        className="h-10 w-10 rounded-full object-contain"
        priority
      />
      <span className="leading-none">
        <span
          className={classNames(
            "block text-[10px] font-semibold uppercase tracking-[0.35em]",
            light ? "text-lightgold" : "text-brown",
          )}
        >
          VAIDHI ENTERPRISES
        </span>
        <span
          className={classNames(
            "font-display text-xl tracking-wide",
            light ? "text-cream" : "text-emerald",
          )}
        >
          Makhana Co.
        </span>
      </span>
    </Link>
  );
}

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, wishlistIds, logout, notify } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  async function handleLogout() {
    await logout();
    notify("You have been signed out", "info");
    setAccountOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-deep px-4 py-2 text-center text-[11px] tracking-wide text-lightgold">
        Complimentary shipping above ₹499{" "}
        <span className="mx-2 text-gold">✦</span> Use code
        <span className="ml-1 font-semibold text-gold">WELCOME10</span> for 10%
        off
      </div>
      <div className="border-b border-emerald/10 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={classNames(
                  "relative text-sm font-medium transition hover:text-brown",
                  pathname === link.href ? "text-brown" : "text-emerald",
                )}
              >
                {link.label}
                {pathname === link.href && (
                  <span className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold" />
                )}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link
              href="/wishlist"
              className="relative rounded-full p-2.5 text-emerald transition hover:bg-emerald/5"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold text-deep">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              className="relative rounded-full p-2.5 text-emerald transition hover:bg-emerald/5"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-emerald px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setAccountOpen((value) => !value)}
                  className="ml-1 flex items-center gap-2 rounded-full border border-emerald/20 py-1.5 pl-2 pr-3 text-sm text-emerald hover:bg-white"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald text-xs font-bold text-gold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-emerald/10 bg-white p-2 shadow-xl">
                    <p className="truncate px-3 py-2 text-xs text-slate-500">
                      {user.email}
                    </p>
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-emerald hover:bg-cream"
                        onClick={() => setAccountOpen(false)}
                      >
                        <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                      </Link>
                    )}
                    <Link
                      href="/account"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-emerald hover:bg-cream"
                      onClick={() => setAccountOpen(false)}
                    >
                      <User className="h-4 w-4" /> My profile
                    </Link>
                    <Link
                      href="/account/orders"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-emerald hover:bg-cream"
                      onClick={() => setAccountOpen(false)}
                    >
                      <ShoppingBag className="h-4 w-4" /> My orders
                    </Link>
                    <button
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="ml-2 hidden rounded-full bg-emerald px-5 py-2 text-sm font-medium text-white transition hover:bg-forest md:block"
              >
                Sign in
              </Link>
            )}
            <button
              className="ml-1 rounded-full p-2 text-emerald md:hidden"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label="Menu"
            >
              {mobileOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="border-t border-emerald/10 bg-cream px-4 py-4 md:hidden">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-medium text-emerald hover:bg-white"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-3 text-sm text-emerald"
                  >
                    Admin dashboard
                  </Link>
                )}
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm text-emerald"
                >
                  My profile
                </Link>
                <Link
                  href="/account/orders"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm text-emerald"
                >
                  My orders
                </Link>
                <button
                  onClick={() => void handleLogout()}
                  className="block w-full rounded-xl px-3 py-3 text-left text-sm text-red-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 block rounded-full bg-emerald px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Sign in
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}