import { CalendarClock, ShieldCheck } from "lucide-react";
import { getMembershipStatus } from "@/lib/db/dashboard";

export default async function MembershipStatus({ userId }: { userId: string }) {
  const status = await getMembershipStatus(userId);

  const pretty = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "—";

  const label =
    status.status === "active"
      ? "Active Membership"
      : status.status
      ? status.status.replaceAll("_", " ")
      : "No Active Plan";

  const badgeClass =
    status.status === "active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-slate-50 text-slate-700 border-slate-200";

  return (
    <section
      aria-labelledby="membership"
      className="rounded-2xl border bg-white/70 p-5 shadow-sm backdrop-blur"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-slate-800" aria-hidden />
          <h2
            id="membership"
            className="text-base font-semibold text-slate-900"
          >
            Membership
          </h2>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${badgeClass}`}
        >
          {label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border bg-white/60 p-4">
          <div className="text-xs text-slate-500">Role</div>
          <div className="mt-0.5 text-sm font-medium text-slate-900">
            {status.is_buyer ? "Buyer" : "Seller"}
          </div>
        </div>
        <div className="rounded-xl border bg-white/60 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Renews / Ends</div>
              <div className="mt-0.5 text-sm font-medium text-slate-900">
                {pretty(status.current_period_end ?? null)}
              </div>
            </div>
            <CalendarClock className="h-5 w-5 text-slate-700" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
