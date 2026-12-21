import Link from "next/link";
import { property } from "@/data";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <span className="rounded-full bg-brand-soft px-4 py-1 text-sm font-semibold text-brand">
        Staydirect
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight">{property.name}</h1>
      <p className="text-muted">
        Booking engine foundation is ready — contracts, pricing engine and cart store are in place.
      </p>
      <Link
        href="/rooms"
        className="rounded-btn bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
      >
        Browse rooms &amp; rates →
      </Link>
    </main>
  );
}
