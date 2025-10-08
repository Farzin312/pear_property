// components/dashboard/NotificationList.tsx
import Link from "next/link";

type Item =
  | { type: "message"; text: string; at: string; conversationId: string }
  | { type: "favorite"; text: string; at: string; propertyUrl: string }
  | { type: "system"; text: string; at: string };

export default function NotificationList({ items }: { items: Item[] }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#73981D0D] ring-1 ring-[#73981D33]">
            {/* minimalist bell glyph using CSS */}
            <span className="block h-4 w-4 rounded-full border-2 border-[#73981D]" />
          </span>
          <div>
            <div className="text-sm font-semibold text-[#0F172A]">
              You’re all caught up
            </div>
            <div className="text-xs text-[#475569]">
              No new messages or listing activity.
            </div>
          </div>
        </div>
      </div>
    );
  }

  const typeChip = (t: Item["type"]) => {
    if (t === "message")
      return (
        <span className="rounded-full bg-[#73981D1A] px-2 py-0.5 text-[10px] text-[#0F172A]">
          Message
        </span>
      );
    if (t === "favorite")
      return (
        <span className="rounded-full bg-[#D979131A] px-2 py-0.5 text-[10px] text-[#0F172A]">
          Favorite
        </span>
      );
    return (
      <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] text-[#0F172A]">
        System
      </span>
    );
  };

  return (
    <ul className="divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/10 bg-white">
      {items.map((n, i) => (
        <li key={i} className="p-4 text-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {typeChip(n.type)}
                <span className="truncate text-[#0F172A]">{n.text}</span>
              </div>
              <div className="mt-1 text-xs text-[#475569]">{n.at}</div>
            </div>
            {n.type === "message" && (
              <Link
                prefetch
                href={`/dashboard/messages?conversation=${encodeURIComponent(
                  n.conversationId
                )}`}
                className="shrink-0 rounded-lg border border-[#73981D33] px-3 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#73981D0D]"
              >
                Open chat
              </Link>
            )}
            {n.type === "favorite" && (
              <Link
                prefetch
                href={n.propertyUrl}
                className="shrink-0 rounded-lg border border-[#D9791333] px-3 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#D979130D]"
              >
                View listing
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
