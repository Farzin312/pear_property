// app/components/sections/ValueProps.tsx
import { BadgeCheck, Users, Shield, Lock } from "lucide-react";

function Card({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="group rounded-2xl border border-[#0F172A1A] bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--pear)]/10 text-[color:var(--pear)]">
        {icon}
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-[13px] leading-6 text-slate-700/80">{text}</p>
    </div>
  );
}

export default function ValueProps() {
  return (
    <section
      className="relative"
      style={{ ["--pear"]: "#73981D" } as React.CSSProperties}
    >
      <div className="mx-auto w-full max-w-7xl px-6 md:px-8 pb-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Card
            icon={<BadgeCheck className="h-5 w-5" />}
            title="Accurate Matches"
            text="Streamlined buyer–seller matching saves you time."
          />
          <Card
            icon={<Users className="h-5 w-5" />}
            title="Broad Network"
            text="Tap into a serious pool of buyers and sellers."
          />
          <Card
            icon={<Shield className="h-5 w-5" />}
            title="Expert Guidance"
            text="Clear steps at every stage for a smoother deal."
          />
          <Card
            icon={<Lock className="h-5 w-5" />}
            title="Secure & Private"
            text="Your data is protected with modern best practices."
          />
        </div>
      </div>
    </section>
  );
}
