import { Link } from "@tanstack/react-router";

export function Logo({ to = "/" }: { to?: "/" | "/dashboard" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" className="size-7" aria-hidden="true">
        <rect width="64" height="64" rx="12" className="fill-primary" />
        <circle cx="28" cy="28" r="13" fill="none" strokeWidth="5" className="stroke-primary-foreground" />
        <path d="M38 38l12 12" strokeWidth="6" strokeLinecap="round" className="stroke-ember" />
        <circle cx="28" cy="28" r="4" className="fill-ember" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">ResearchMind</span>
    </Link>
  );
}
