import { Loader2 } from "lucide-react";
import { classNames } from "@/utils/classnames";
export function Button({
  children,
  variant = "primary",
  size = "md",
  loading,
  className,
  ...props
}) {
  const variants = {
    primary: "bg-emerald text-white hover:bg-forest border border-emerald",
    gold: "bg-gold text-deep hover:bg-lightgold border border-gold font-semibold",
    outline:
      "border border-emerald/30 text-emerald hover:border-emerald hover:bg-emerald/5",
    ghost: "text-emerald hover:bg-emerald/5 border border-transparent",
    danger: "bg-red-700 text-white hover:bg-red-800 border border-red-700",
    cream: "bg-cream text-emerald hover:bg-white border border-cream",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base",
  };
  return (
    <button
      className={classNames(
        "inline-flex items-center justify-center gap-2 rounded-full transition disabled:cursor-not-allowed disabled:opacity-55",
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
export function Input({ label, error, className, ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-forest">
          {label}
        </span>
      )}
      <input
        className={classNames(
          "w-full rounded-xl border border-emerald/15 bg-white px-4 py-2.5 text-sm text-ink transition placeholder:text-slate-400",
          className,
        )}
        {...props}
      />
      {error && (
        <span className="mt-1 block text-xs text-red-600">{error}</span>
      )}
    </label>
  );
}
export function Textarea({ label, className, ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-forest">
          {label}
        </span>
      )}
      <textarea
        className={classNames(
          "w-full rounded-xl border border-emerald/15 bg-white px-4 py-2.5 text-sm text-ink transition placeholder:text-slate-400",
          className,
        )}
        {...props}
      />
    </label>
  );
}
export function Select({ label, children, className, ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-forest">
          {label}
        </span>
      )}
      <select
        className={classNames(
          "w-full rounded-xl border border-emerald/15 bg-white px-4 py-2.5 text-sm text-ink transition",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
export function Badge({ children, className }) {
  return (
    <span
      className={classNames(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
        className,
      )}
    >
      {children}
    </span>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  light,
}) {
  return (
    <div
      className={classNames(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "",
      )}
    >
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
          {eyebrow}
        </p>
      )}
      <h2
        className={classNames(
          "font-display text-3xl leading-tight md:text-4xl lg:text-[2.75rem]",
          light ? "text-cream" : "text-emerald",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={classNames(
            "mt-4 text-sm leading-7 md:text-base",
            light ? "text-lightgold/80" : "text-slate-600",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-emerald/20 bg-white/50 px-6 py-16 text-center">
      {icon && <div className="mb-4 text-gold">{icon}</div>}
      <h3 className="font-display text-2xl text-emerald">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-slate-600">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-emerald">
      <Loader2 className="h-7 w-7 animate-spin text-gold" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
export function PageHero({ title, subtitle, crumb }) {
  return (
    <section className="hero-pattern py-14 text-center md:py-20">
      <div className="mx-auto max-w-4xl px-4">
        {crumb && (
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gold">
            {crumb}
          </p>
        )}
        <h1 className="font-display text-4xl text-cream md:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-lightgold/80 md:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
