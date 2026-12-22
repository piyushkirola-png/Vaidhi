"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/Providers";
import { classNames } from "@/utils/helpers";
import { productService } from "@/services/productService";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/bulk-enquiry", label: "Bulk Enquiry" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2 sm:gap-3">
      <Image
        src="/logo.png"
        alt="VAIDHI ENTERPRISES"
        width={44}
        height={44}
        className="h-8 w-8 rounded-full object-contain sm:h-11 sm:w-11"
        priority
      />
      <span className="leading-tight">
        <span
          className={classNames(
            "block font-display text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-[13px] sm:tracking-[0.28em]",
            light ? "text-lightgold" : "text-brown",
          )}
        >
          VAIDHI ENTERPRISES
        </span>
        <span
          className={classNames(
            "mt-0.5 block text-[7px] font-medium uppercase tracking-[0.22em] sm:text-[9px] sm:tracking-[0.32em]",
            light ? "text-cream/70" : "text-emerald/70",
          )}
        >
          All Products, One Destination
        </span>
      </span>
    </Link>
  );
}

function SearchDropdown({ onClose, mobile = false }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (mobile) inputRef.current?.focus();
  }, [mobile]);

  useEffect(() => {
    function handleClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        if (mobile) onClose?.();
        else setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [mobile, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      productService
        .list({ search: query.trim(), limit: 5 })
        .then((data) => {
          if (active) setResults(data.products || []);
        })
        .catch(() => {
          if (active) setResults([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    onClose?.();
    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div
      ref={boxRef}
      className={mobile ? "relative w-full" : "relative hidden lg:block"}
    >
      <form onSubmit={handleSubmit} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald/60" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products..."
          className={classNames(
            "rounded-full border border-emerald/20 bg-white py-2 pl-9 pr-3 text-sm text-emerald placeholder:text-emerald/40 transition-all",
            mobile ? "w-full" : "w-44 focus:w-60",
          )}
        />
      </form>
      {open && query.trim() && (
        <div
          className={classNames(
            "mt-2 rounded-2xl border border-emerald/10 bg-white p-2 shadow-xl",
            mobile ? "w-full" : "absolute right-0 w-72",
          )}
        >
          {loading ? (
            <p className="px-3 py-2 text-xs text-slate-500">Searching...</p>
          ) : results.length > 0 ? (
            <>
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={() => {
                    setOpen(false);
                    onClose?.();
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-cream"
                >
                  {product.image && (
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-lg object-cover"
                    />
                  )}
                  <span className="flex-1 truncate text-sm text-emerald">
                    {product.name}
                  </span>
                  <span className="text-xs font-semibold text-brown">
                    ₹{product.price}
                  </span>
                </Link>
              ))}
              <Link
                href={`/products?search=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setOpen(false);
                  onClose?.();
                }}
                className="mt-1 block rounded-xl bg-emerald px-3 py-2 text-center text-xs font-semibold text-white hover:bg-forest"
              >
                Show All Results
              </Link>
            </>
          ) : (
            <p className="px-3 py-2 text-xs text-slate-500">
              No products found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, wishlistIds, logout, notify } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  async function handleLogout() {
    await logout();
    notify("You have been signed out", "info");
    setAccountOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50">
      {/* Marquee announcement bar */}
      <div className="overflow-hidden bg-deep py-1.5 text-[10px] tracking-wide text-lightgold sm:py-2 sm:text-[11px]">
        <div className="animate-marquee flex w-max whitespace-nowrap">
          <span className="px-4">
            Complimentary shipping above ₹499 ✦ Use code
            <span className="ml-1 font-semibold text-gold">WELCOME10</span> for
            10% off ✦ All Products, One Destination ✦ VAIDHI ✦ Farm-direct from
            Mithilanchal, Bihar
          </span>
          <span className="px-4">
            Complimentary shipping above ₹499 ✦ Use code
            <span className="ml-1 font-semibold text-gold">WELCOME10</span> for
            10% off ✦ All Products, One Destination ✦ VAIDHI ✦ Farm-direct from
            Mithilanchal, Bihar
          </span>
        </div>
      </div>

      <div className="border-b border-emerald/10 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-2 px-3 sm:h-[78px] sm:gap-4 sm:px-4 lg:px-8">
          <Logo />

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 xl:flex">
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

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <SearchDropdown />
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="rounded-full p-2 text-emerald transition hover:bg-emerald/5 lg:hidden"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/wishlist"
              className="relative rounded-full p-2 text-emerald transition hover:bg-emerald/5 sm:p-2.5"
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
              className="relative rounded-full p-2 text-emerald transition hover:bg-emerald/5 sm:p-2.5"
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
              className="rounded-full p-2 text-emerald xl:hidden"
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

        {/* Mobile search bar */}
        {searchOpen && (
          <div className="border-t border-emerald/10 bg-cream px-3 py-3 lg:hidden">
            <SearchDropdown mobile onClose={() => setSearchOpen(false)} />
          </div>
        )}

        {/* Mobile menu — 2 horizontal rows of pill chips */}
        {mobileOpen && (
          <nav className="border-t border-emerald/10 bg-cream px-3 py-4 xl:hidden">
            {/* Row 1 — nav links */}
            <div className="flex flex-wrap gap-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={classNames(
                    "rounded-full border px-4 py-2 text-sm font-medium transition",
                    pathname === link.href
                      ? "border-emerald bg-emerald text-white"
                      : "border-emerald/20 bg-white text-emerald hover:border-emerald",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="gold-divider my-4" />

            {/* Row 2 — account links */}
            {user ? (
              <div className="flex flex-wrap gap-2">
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-emerald/20 bg-emerald/5 px-4 py-2 text-sm font-medium text-emerald transition hover:border-emerald"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-emerald/20 bg-emerald/5 px-4 py-2 text-sm font-medium text-emerald transition hover:border-emerald"
                >
                  My Profile
                </Link>
                <Link
                  href="/account/orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-emerald/20 bg-emerald/5 px-4 py-2 text-sm font-medium text-emerald transition hover:border-emerald"
                >
                  My Orders
                </Link>
                <button
                  onClick={() => void handleLogout()}
                  className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition hover:border-red-300"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block rounded-full bg-emerald px-4 py-3 text-center text-sm font-semibold text-white"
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
