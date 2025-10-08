"use client";

import Link from "next/link";
import * as React from "react";
import { useMemo, useState } from "react";
import ListingEditDialogTrigger from "@/components/dashboard/ListingEditDialogTrigger";
// REPLACED: import ListingActiveToggle from "@/components/dashboard/ListingActiveToggle";
import Modal from "@/components/ui/Modal";
import { deleteListing, setListingStatus } from "@/app/dashboard/actions";

type MarketStatus =
  | "published"
  | "pending"
  | "under_contract"
  | "sold"
  | "off_market";

type Row = {
  property_id: string;
  property_url_key: string;
  headline: string | null;
  market_status: MarketStatus | null;
  favorite_count: number | null;
  created_at: string | null;
};

function fmtDate(iso: string | null) {
  return iso ? new Date(iso).toLocaleDateString() : "—";
}

function StatusPill({ status }: { status: MarketStatus | null }) {
  const text = (status ?? "off_market").replaceAll("_", " ");
  return (
    <span className="inline-flex items-center rounded-full border border-black/10 bg-black/5 px-2.5 py-1 text-xs capitalize text-[#0F172A]">
      {text}
    </span>
  );
}

function isInactive(s: MarketStatus | null): boolean {
  return s === "off_market";
}

function StatusSelect({
  propertyId,
  current,
  onChanged,
}: {
  propertyId: string;
  current: MarketStatus;
  onChanged?: (next: MarketStatus) => void;
}) {
  const [pending, setPending] = useState<MarketStatus | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const openConfirm = (value: string) => {
    const next = value as MarketStatus;
    if (next === current) return;
    setPending(next);
    setConfirm(true);
  };

  const doApply = async () => {
    if (!pending) return;
    setSaving(true);
    setErr(null);
    const res = await setListingStatus(propertyId, pending);
    setSaving(false);
    if (res && "error" in res) {
      setErr(res.error ?? null);
    } else {
      setConfirm(false);
      onChanged?.(pending);
    }
  };

  return (
    <>
      <select
        value={current}
        onChange={(e) => openConfirm(e.target.value)}
        className="w-full rounded-lg border border-black/10 bg-white px-2 py-1.5 text-xs text-[#0F172A] outline-none focus:border-[#73981D]"
        aria-label="Change listing status"
      >
        <option value="published">Published</option>
        <option value="pending">Pending</option>
        <option value="under_contract">Under contract</option>
        <option value="sold">Sold (off)</option>
        <option value="off_market">Unpublished</option>
      </select>

      <Modal
        open={confirm}
        onOpenChange={setConfirm}
        kind="confirm"
        title="Change status?"
        description={
          pending
            ? `Set this listing to “${pending.replaceAll("_", " ")}”?`
            : ""
        }
        confirmLabel={saving ? "Applying…" : "Yes, change"}
        cancelLabel="Cancel"
        onConfirm={doApply}
        onCancel={() => setConfirm(false)}
        loading={saving}
      />
      <Modal
        open={!!err}
        onOpenChange={(v) => !v && setErr(null)}
        kind="notice"
        tone="error"
        title="Something went wrong"
        description={err ?? undefined}
      />
    </>
  );
}

export default function ListingsTable({
  items,
  page,
  pageSize,
  total,
}: {
  items: Row[];
  page: number;
  pageSize: number;
  total: number;
}) {
  const [showInactive, setShowInactive] = useState<boolean>(true);
  const [pendingDelete, setPendingDelete] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [notice, setNotice] = useState<{
    open: boolean;
    ok?: boolean;
    msg?: string;
  }>({ open: false });
  const [localItems, setLocalItems] = useState<Row[]>(items);

  const filtered = useMemo(
    () =>
      showInactive
        ? localItems
        : localItems.filter((r) => !isInactive(r.market_status)),
    [localItems, showInactive]
  );

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < pages;

  const start = useMemo(
    () => (filtered.length ? (page - 1) * pageSize + 1 : 0),
    [page, pageSize, filtered.length]
  );
  const end = useMemo(
    () => Math.min((page - 1) * pageSize + filtered.length, total),
    [page, pageSize, filtered.length, total]
  );

  const doDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await deleteListing(pendingDelete.property_id);
    setDeleting(false);
    setPendingDelete(null);
    setNotice({
      open: true,
      ok: !res?.error,
      msg: res?.error ? res.error : "Listing deleted.",
    });
  };

  return (
    <div className="rounded-2xl border border-black/10 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-black/10 px-4 py-3">
        <div className="text-sm font-medium text-[#0F172A]">Your listings</div>
        <label className="flex items-center gap-2 text-xs text-[#475569]">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-black/20"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
          />
          Show inactive
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-black/5 text-left">
            <tr>
              <th className="px-4 py-2 font-medium text-[#475569]">Headline</th>
              <th className="px-4 py-2 font-medium text-[#475569]">Status</th>
              <th className="px-4 py-2 font-medium text-[#475569]">Change</th>
              <th className="px-4 py-2 font-medium text-[#475569]">
                Favorites
              </th>
              <th className="px-4 py-2 font-medium text-[#475569]">Created</th>
              <th className="px-4 py-2 font-medium text-[#475569]"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr
                key={r.property_id}
                className="border-t border-black/5 hover:bg-black/5/30"
              >
                <td className="px-4 py-2">
                  <Link
                    href={`/properties/${r.property_url_key}`}
                    className="text-[#0F172A] hover:underline"
                    prefetch
                  >
                    {r.headline ?? "Untitled Listing"}
                  </Link>
                </td>
                <td className="px-4 py-2">
                  <StatusPill status={r.market_status} />
                </td>
                <td className="px-4 py-2">
                  <StatusSelect
                    propertyId={r.property_id}
                    current={(r.market_status ?? "off_market") as MarketStatus}
                    onChanged={(next) =>
                      setLocalItems((items) =>
                        items.map((x) =>
                          x.property_id === r.property_id
                            ? { ...x, market_status: next }
                            : x
                        )
                      )
                    }
                  />
                </td>
                <td className="px-4 py-2 tabular-nums">
                  {r.favorite_count ?? 0}
                </td>
                <td className="px-4 py-2">{fmtDate(r.created_at)}</td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/properties/${r.property_url_key}`}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F172A] ring-1 ring-black/10 hover:bg-black/5"
                      prefetch
                    >
                      View
                    </Link>
                    <ListingEditDialogTrigger
                      propertyId={r.property_id}
                      headline={r.headline}
                    />
                    <button
                      aria-label="Delete listing"
                      className="rounded-lg p-1.5 text-[#7f1d1d] ring-1 ring-red-200 hover:bg-red-50"
                      onClick={() => setPendingDelete(r)}
                      title="Delete listing"
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[#475569]"
                >
                  {items.length
                    ? 'All results are inactive. Enable "Show inactive" to view them.'
                    : "You have no listings yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination footer */}
      <div className="flex items-center justify-between border-t border-black/10 px-4 py-3 text-xs text-[#475569]">
        <div>
          {filtered.length ? (
            <>
              Showing {start}–{end} of {total}
            </>
          ) : (
            <>No results</>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/listings?page=${page - 1}`}
            aria-disabled={!hasPrev}
            className={[
              "rounded-lg px-3 py-1.5 ring-1 ring-black/10 hover:bg-black/5",
              !hasPrev ? "pointer-events-none opacity-50" : "",
            ].join(" ")}
            prefetch
          >
            Previous
          </Link>
          <span className="tabular-nums">
            Page {page} / {pages || 1}
          </span>
          <Link
            href={`/dashboard/listings?page=${page + 1}`}
            aria-disabled={!hasNext}
            className={[
              "rounded-lg px-3 py-1.5 ring-1 ring-black/10 hover:bg-black/5",
              !hasNext ? "pointer-events-none opacity-50" : "",
            ].join(" ")}
            prefetch
          >
            Next
          </Link>
        </div>
      </div>

      {/* Confirm delete */}
      <Modal
        open={!!pendingDelete}
        onOpenChange={(v) => {
          if (!v) setPendingDelete(null);
        }}
        kind="confirm"
        title="Delete this listing?"
        description={pendingDelete?.headline ?? "This cannot be undone."}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={doDelete}
        onCancel={() => setPendingDelete(null)}
        loading={deleting}
      />

      {/* Notice after delete */}
      <Modal
        open={notice.open}
        onOpenChange={(v) => setNotice((s) => ({ ...s, open: v }))}
        kind="notice"
        tone={notice.ok ? "success" : "error"}
        title={notice.ok ? "Done" : "Something went wrong"}
        description={notice.msg}
      />
    </div>
  );
}
