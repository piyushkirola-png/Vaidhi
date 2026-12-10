"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShoppingCart,
  TicketPercent,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useApp } from "@/context/Providers";
import { classNames } from "@/utils/helpers";
const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Manage Products", icon: Package },
  {
    href: "/admin/products?action=new",
    label: "Add Product",
    icon: PlusCircle,
  },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Manage Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/coupons", label: "Coupons & Discounts", icon: TicketPercent },
  { href: "/admin/messages", label: "Contact Messages", icon: Mail },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/profile", label: "Admin Profile", icon: UserCog },
];
export function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, notify } = useApp();
  const [open, setOpen] = useState(false);
  async function handleLogout() {
    await logout();
    notify("Signed out", "info");
    router.push("/login");
  }
  const sidebar = (
    <div className="flex h-full flex-col bg-deep text-lightgold">
      <div className="flex h-[74px] items-center gap-3 border-b border-gold/15 px-6">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/50 text-xl">
          🪷
        </span>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-gold">
            VAIDHI ENTERPRISES
          </p>
          <p className="font-display text-lg text-cream">Admin Studio</p>
        </div>
      </div>
      <nav className="admin-scroll flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {nav.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href.split("?")[0]) &&
                item.href !== "/admin/products?action=new";
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className={classNames(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition",
                active
                  ? "bg-emerald text-white shadow-lg"
                  : "text-lightgold/70 hover:bg-white/5 hover:text-cream",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gold/15 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold font-bold text-deep">
            {user.name.charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-cream">{user.name}</p>
            <p className="truncate text-[10px] text-lightgold/50">
              {user.email}
            </p>
          </div>
          <button
            onClick={() => void handleLogout()}
            className="text-lightgold/60 hover:text-gold"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <Link
          href="/"
          className="mt-3 block text-center text-xs text-gold hover:underline"
        >
          ← View storefront
        </Link>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-[100] overflow-auto bg-[#f4f1e8]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {sidebar}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72">{sidebar}</aside>
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 text-white"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-emerald/10 bg-white/90 px-4 backdrop-blur md:px-8">
          <button
            className="rounded-lg p-2 text-emerald lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-slate-500 md:block">
            VAIDHI ENTERPRISES Makhana Co.{" "}
            <span className="mx-2 text-gold">/</span> Administration
          </p>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald/10 px-3 py-1 text-xs font-semibold text-emerald">
              Administrator
            </span>
            <span className="text-sm font-medium text-emerald">
              {user.name}
            </span>
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
