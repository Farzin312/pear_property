import Link from "next/link";
import { Button } from "@/components/reusable/Button";

type Props = {
  total: number;
  page: number;
  perPage: number;
  searchParams: { [key: string]: string | string[] | undefined };
  makeUrl: (
    sp: Props["searchParams"],
    patch: Record<string, string | number | undefined>
  ) => string;
};

export default function Pagination({
  total,
  page,
  perPage,
  searchParams,
  makeUrl,
}: Props) {
  const last = Math.max(1, Math.ceil(total / perPage));
  const prevUrl = makeUrl(searchParams, { page: Math.max(1, page - 1) });
  const nextUrl = makeUrl(searchParams, { page: Math.min(last, page + 1) });

  if (total <= perPage) return null;

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-3"
      aria-label="Pagination"
    >
      <Link
        href={prevUrl}
        aria-disabled={page <= 1}
        className={page <= 1 ? "pointer-events-none opacity-50" : ""}
        prefetch
      >
        <Button
          variant="accent"
          className="text-[#0F172A] hover:bg-[#0F172A0D]"
        >
          Previous
        </Button>
      </Link>
      <span className="text-sm text-[#0F172A]/60">
        Page {page} of {last}
      </span>
      <Link
        href={nextUrl}
        aria-disabled={page >= last}
        className={page >= last ? "pointer-events-none opacity-50" : ""}
        prefetch
      >
        <Button
          variant="primary"
          className="text-[#0F172A] hover:bg-[#0F172A0D]"
        >
          Next
        </Button>
      </Link>
    </nav>
  );
}
