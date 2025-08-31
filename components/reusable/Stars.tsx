// components/reusable/Stars.tsx
import { Star as StarIcon } from "lucide-react";

export default function Stars({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, rating));
  return (
    <span className="inline-flex items-center" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, clamped - i));
        return (
          <span key={i} className="relative inline-block h-5 w-5">
            <StarIcon className="absolute inset-0 h-5 w-5 text-slate-300" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <StarIcon className="h-5 w-5 text-yellow-400" fill="#EEDF09E7" />
            </span>
          </span>
        );
      })}
    </span>
  );
}
