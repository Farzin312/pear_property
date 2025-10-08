export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div className="h-7 w-44 rounded bg-black/10 animate-pulse" />
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl border border-black/10 bg-white p-5 shadow-sm"
            >
              <div className="h-full w-full rounded-xl bg-black/5 animate-pulse" />
            </div>
          ))}
        </div>
        <aside className="space-y-6">
          <div className="h-40 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <div className="h-full w-full rounded-xl bg-black/5 animate-pulse" />
          </div>
        </aside>
      </div>
    </div>
  );
}
