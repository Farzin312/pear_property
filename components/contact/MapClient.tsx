"use client";
import dynamic from "next/dynamic";

const Skeleton = () => (
  <div
    className="relative h-[360px] w-full rounded-xl overflow-hidden border border-black/10 bg-white"
    aria-hidden
  >
    <div className="absolute inset-0 grid place-items-center">
      <div className="inline-flex items-center gap-2 text-sm text-black/60">
        <span className="h-4 w-4 animate-spin rounded-full border border-black/20 border-t-black/60" />
        Loading map…
      </div>
    </div>
  </div>
);

const LocationMap = dynamic(() => import("@/components/reusable/LocationMap"), {
  ssr: false,
  loading: () => <Skeleton />, // ✅ proper spinner/skeleton
});

export default LocationMap;
