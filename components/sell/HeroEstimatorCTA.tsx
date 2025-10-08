import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { Button } from "@/components/reusable/Button";

/** A slim inline banner that won't visually clash with your right-side cards */
export default function HeroEstimatorCTA() {
  return (
    <div className="mt-4">
      <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#0F172A1A] bg-white/90 px-3 py-2 shadow-sm backdrop-blur">
        <p className="flex items-center gap-2 text-sm text-[#0F172A]">
          <Lightbulb className="h-4 w-4 text-[#D97913]" aria-hidden />
          Curious what your place could list for?
        </p>
        <Button variant="accent" size="sm" className="shrink-0">
          <Link
            href="/sell#estimate-form"
            aria-label="Get an AI price estimate"
          >
            Get estimate
          </Link>
        </Button>
      </div>
    </div>
  );
}
