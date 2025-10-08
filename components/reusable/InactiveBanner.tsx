// components/property/InactiveBanner.tsx
"use client";

export default function InactiveBanner() {
  return (
    <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      This listing is currently <strong>Inactive</strong>. Details may be out of
      date.
    </div>
  );
}
