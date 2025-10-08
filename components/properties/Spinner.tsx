"use client";

export default function Spinner({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center">
      <div
        className="animate-spin rounded-full border-4 border-[#D97913]/30 border-t-[#D97913]"
        style={{ width: size, height: size }}
        aria-label="Loading"
      />
    </div>
  );
}
