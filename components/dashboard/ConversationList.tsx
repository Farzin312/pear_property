// components/dashboard/ConversationList.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import type { ConversationWithLastMessage } from "@/app/types/db";

type Props = {
  items: ConversationWithLastMessage[];
  activeId?: string;
  linkTo?: string;
  /** When items are empty, show N skeleton rows as placeholders */
  loadingFallbackCount?: number;
};

export default function ConversationList({
  items,
  activeId,
  linkTo = "/dashboard/messages",
  loadingFallbackCount = 0,
}: Props) {
  const hasItems = items.length > 0;

  // Hooks must be called unconditionally (before any early return).
  const rows = useMemo<ConversationWithLastMessage[]>(() => {
    if (hasItems) return items;
    // Produce fake rows for skeletons
    return Array.from({ length: loadingFallbackCount }).map((_, i) => ({
      conversation: { conversation_id: `skeleton-${i}` },
      other_party: { user_id: "", display_name: "", avatar_url: "" },
      property: {
        property_id: "",
        headline: "",
        property_url_key: "",
        city: "",
        state_region: "",
        price_usd: null,
      },
      last_message: undefined,
      unread_count: 0,
    })) as unknown as ConversationWithLastMessage[];
  }, [hasItems, items, loadingFallbackCount]);

  // Now it's safe to early-return after hooks
  if (!hasItems && loadingFallbackCount === 0) {
    return (
      <div className="p-6 text-sm text-[#475569]">No conversations yet.</div>
    );
  }

  return (
    <ul className="divide-y divide-black/5">
      {rows.map((c) => {
        const id = c.conversation.conversation_id;
        const isActive = id === activeId;
        const href = hasItems ? `${linkTo}?conversation=${id}` : undefined;

        const title =
          c.other_party.display_name?.trim() || (hasItems ? "Chat" : "\u00A0");

        const sub =
          c.property.headline?.trim() || (hasItems ? "Listing" : "\u00A0");

        const unread = typeof c.unread_count === "number" && c.unread_count > 0;

        return (
          <li
            key={id}
            className={`relative transition-colors ${
              isActive ? "bg-[#73981D0D]" : "bg-white hover:bg-slate-50"
            }`}
          >
            {href ? (
              <Link
                href={href}
                className="block px-4 py-3"
                aria-current={isActive ? "page" : undefined}
              >
                <Row
                  title={title}
                  sub={sub}
                  unread={unread ? c.unread_count! : 0}
                  avatarUrl={c.other_party.avatar_url ?? null}
                  isSkeleton={false}
                />
              </Link>
            ) : (
              <div className="px-4 py-3">
                <Row title="" sub="" unread={0} avatarUrl={null} isSkeleton />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Row({
  title,
  sub,
  unread,
  avatarUrl,
  isSkeleton,
}: {
  title: string;
  sub: string;
  unread: number;
  avatarUrl: string | null;
  isSkeleton: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        {isSkeleton ? (
          <div className="size-10 animate-pulse rounded-full bg-slate-200" />
        ) : avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            className="size-10 rounded-full object-cover"
            width={40}
            height={40}
          />
        ) : (
          <div className="size-10 rounded-full bg-slate-100" aria-hidden />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div
          className={`truncate text-sm font-medium ${
            isSkeleton
              ? "animate-pulse bg-slate-200 text-transparent rounded"
              : "text-[#0F172A]"
          }`}
        >
          {isSkeleton ? "             " : title}
        </div>
        <div
          className={`truncate text-xs ${
            isSkeleton
              ? "mt-1 animate-pulse bg-slate-200 text-transparent rounded"
              : "text-[#475569]"
          }`}
        >
          {isSkeleton ? "                     " : sub}
        </div>
      </div>
      {unread > 0 && !isSkeleton && (
        <span
          className="shrink-0 rounded-full bg-[#D97913] px-2 py-0.5 text-xs font-medium text-white"
          aria-label={`${unread} unread ${
            unread === 1 ? "message" : "messages"
          }`}
        >
          {unread}
        </span>
      )}
    </div>
  );
}
