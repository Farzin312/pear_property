import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { MapPin } from "lucide-react";

type Props = {
  href: string;
  imageUrl?: string | null;
  headline: string;
  priceUsd?: number | null;
  city?: string | null;
  state?: string | null;
  meta?: string;
  className?: string;
};

export default function PropertyMiniCard({
  href,
  imageUrl,
  headline,
  priceUsd,
  city,
  state,
  meta,
  className,
}: Props) {
  const price =
    typeof priceUsd === "number" ? `$${priceUsd.toLocaleString()}` : "—";
  return (
    <Link
      href={href}
      className={clsx(
        "group relative grid grid-cols-[112px,1fr] gap-4 rounded-xl border bg-white/70 p-3 shadow-sm transition hover:shadow-md backdrop-blur-sm",
        className
      )}
      aria-label={headline}
    >
      <div className="relative h-24 w-28 overflow-hidden rounded-lg ring-1 ring-black/5">
        {imageUrl ? (
          <Image src={imageUrl} alt={headline} fill className="object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#73981D]/10 to-[#D97913]/10" />
        )}
        <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-black/10" />
      </div>

      <div className="flex min-w-0 flex-col">
        <div className="text-sm font-semibold text-slate-900 line-clamp-1">
          {headline}
        </div>
        <div className="mt-0.5 text-sm text-slate-600 flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" aria-hidden />
          <span className="line-clamp-1">
            {city ?? "—"},{state ?? ""}
          </span>
        </div>
        <div className="mt-1 text-base font-bold text-slate-900">{price}</div>
        {meta && <div className="mt-0.5 text-xs text-slate-500">{meta}</div>}
      </div>
    </Link>
  );
}
