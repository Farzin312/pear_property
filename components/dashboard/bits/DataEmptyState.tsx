import { Sparkles } from "lucide-react";

export default function DataEmptyState({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-white/60 p-8 text-center shadow-sm backdrop-blur">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#73981D]/15 to-[#D97913]/15">
        <Sparkles className="h-5 w-5 text-slate-700" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
