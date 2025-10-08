// components/dashboard/PreferencesFormClient.tsx
"use client";

import { useMemo, useState, useTransition } from "react";
import { BuyerPrefsSchema, type BuyerPrefsInput } from "@/lib/zod/buyer_prefs";
import { upsertBuyerPrefs } from "@/app/dashboard/actions";
import ChipAutocomplete from "@/components/reusable/ChipAutocomplete";
import Modal from "@/components/reusable/Modal";

const PRICE_STEPS = [
  null,
  250_000,
  500_000,
  750_000,
  1_000_000,
  1_500_000,
  2_000_000,
  3_000_000,
  4_000_000,
  5_000_000,
  7_500_000,
  10_000_000,
] as const;

const BED_CHOICES = [null, 1, 2, 3, 4, 5] as const;
const BATH_CHOICES = [null, 1, 2, 3, 4, 5] as const;

function formatMoney(n: number | null) {
  if (n == null) return "Any";
  return `$${n.toLocaleString()}`;
}
function parseMoneyDraft(v: string): number | null {
  const cleaned = v.replace(/[^\d]/g, "");
  if (!cleaned) return null;
  return Number(cleaned);
}
function pretty(v: string) {
  const n = parseMoneyDraft(v);
  return n == null ? "" : n.toLocaleString();
}

export default function PreferencesFormClient({
  initial,
}: {
  initial: BuyerPrefsInput | null;
}) {
  const [form, setForm] = useState<BuyerPrefsInput>(
    initial ?? {
      price_min: null,
      price_max: null,
      bedrooms_min: null,
      bathrooms_min: null,
      preferred_locations: [],
      desired_amenities: [],
    }
  );
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [okOpen, setOkOpen] = useState(false);

  const [minMode, setMinMode] = useState<"select" | "custom">("select");
  const [maxMode, setMaxMode] = useState<"select" | "custom">("select");
  const [minDraft, setMinDraft] = useState("");
  const [maxDraft, setMaxDraft] = useState("");

  const priceMaxOptions = useMemo(() => {
    return PRICE_STEPS.filter(
      (v) => v == null || form.price_min == null || v >= form.price_min
    );
  }, [form.price_min]);

  const addChip = (
    key: "preferred_locations" | "desired_amenities",
    value: string
  ) => {
    const v = value.trim();
    if (!v) return;
    setForm((f) => ({
      ...f,
      [key]: Array.from(new Set([...(f[key] ?? []), v])),
    }));
  };

  const removeChip = (
    key: "preferred_locations" | "desired_amenities",
    value: string
  ) => {
    setForm((f) => ({
      ...f,
      [key]: (f[key] ?? []).filter((x) => x !== value),
    }));
  };

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setErr(null);

          // apply drafts if custom
          if (minMode === "custom") {
            const n = parseMoneyDraft(minDraft);
            if (n != null) form.price_min = n;
          }
          if (maxMode === "custom") {
            const n = parseMoneyDraft(maxDraft);
            if (n != null) form.price_max = n;
          }

          const parsed = BuyerPrefsSchema.safeParse(form);
          if (!parsed.success) {
            setErr(parsed.error.issues[0]?.message ?? "Invalid preferences");
            return;
          }
          start(async () => {
            const res = await upsertBuyerPrefs(parsed.data);
            if (res?.error) setErr(res.error);
            else setOkOpen(true);
          });
        }}
        className="grid gap-5 md:grid-cols-2"
      >
        {/* Prices */}
        <div>
          <label className="mb-1 block text-sm text-[#475569]">Min price</label>
          <div className="flex gap-2">
            <select
              className="w-full rounded-xl border border-black/10 px-3 py-2 focus:ring-2 focus:ring-[#73981D] bg-white"
              value={
                minMode === "select" ? String(form.price_min ?? "") : "custom"
              }
              onChange={(e) => {
                if (e.target.value === "custom") {
                  setMinMode("custom");
                } else {
                  setMinMode("select");
                  setForm((f) => ({
                    ...f,
                    price_min: e.target.value ? Number(e.target.value) : null,
                  }));
                }
              }}
            >
              {PRICE_STEPS.map((v, i) => (
                <option key={i} value={v ?? ""}>
                  {formatMoney(v)}
                </option>
              ))}
              <option value="custom">Custom…</option>
            </select>
            {minMode === "custom" && (
              <input
                inputMode="numeric"
                placeholder="0"
                value={pretty(minDraft)}
                onChange={(e) => setMinDraft(e.target.value)}
                onBlur={(e) => setMinDraft(e.target.value)}
                className="w-36 rounded-xl border border-black/10 px-3 py-2 focus:ring-2 focus:ring-[#73981D]"
              />
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm text-[#475569]">Max price</label>
          <div className="flex gap-2">
            <select
              className="w-full rounded-xl border border-black/10 px-3 py-2 focus:ring-2 focus:ring-[#73981D] bg-white"
              value={
                maxMode === "select" ? String(form.price_max ?? "") : "custom"
              }
              onChange={(e) => {
                if (e.target.value === "custom") {
                  setMaxMode("custom");
                } else {
                  setMaxMode("select");
                  setForm((f) => ({
                    ...f,
                    price_max: e.target.value ? Number(e.target.value) : null,
                  }));
                }
              }}
            >
              {priceMaxOptions.map((v, i) => (
                <option key={i} value={v ?? ""}>
                  {formatMoney(v)}
                </option>
              ))}
              <option value="custom">Custom…</option>
            </select>
            {maxMode === "custom" && (
              <input
                inputMode="numeric"
                placeholder="0"
                value={pretty(maxDraft)}
                onChange={(e) => setMaxDraft(e.target.value)}
                onBlur={(e) => setMaxDraft(e.target.value)}
                className="w-36 rounded-xl border border-black/10 px-3 py-2 focus:ring-2 focus:ring-[#73981D]"
              />
            )}
          </div>
        </div>

        {/* Beds / Baths */}
        <div>
          <label className="mb-1 block text-sm text-[#475569]">Min beds</label>
          <select
            className="w-full rounded-xl border border-black/10 px-3 py-2 focus:ring-2 focus:ring-[#73981D] bg-white"
            value={form.bedrooms_min ?? ""}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                bedrooms_min: e.target.value ? Number(e.target.value) : null,
              }))
            }
          >
            {BED_CHOICES.map((v, i) => (
              <option key={i} value={v ?? ""}>
                {v == null ? "Any" : `${v}+`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-[#475569]">Min baths</label>
          <select
            className="w-full rounded-xl border border-black/10 px-3 py-2 focus:ring-2 focus:ring-[#73981D] bg-white"
            value={form.bathrooms_min ?? ""}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                bathrooms_min: e.target.value ? Number(e.target.value) : null,
              }))
            }
          >
            {BATH_CHOICES.map((v, i) => (
              <option key={i} value={v ?? ""}>
                {v == null ? "Any" : `${v}+`}
              </option>
            ))}
          </select>
        </div>

        {/* Locations chips with suggestions (multi-select) */}
        <ChipAutocomplete
          label="Preferred locations"
          placeholder="Type a neighborhood or city"
          values={form.preferred_locations ?? []}
          onAdd={(v) => addChip("preferred_locations", v)}
          onRemove={(v) => removeChip("preferred_locations", v)}
          className="md:col-span-2"
          suggestUrl="/api/locations"
        />

        {/* Amenities chips with suggestions (multi-select) */}
        <ChipAutocomplete
          label="Desired amenities"
          placeholder="Type to search common amenities"
          values={form.desired_amenities ?? []}
          onAdd={(v) => addChip("desired_amenities", v)}
          onRemove={(v) => removeChip("desired_amenities", v)}
          className="md:col-span-2"
          suggestUrl="/api/amenities"
        />

        {err && <p className="md:col-span-2 text-sm text-red-600">{err}</p>}

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-[#73981D] px-4 py-2 text-white hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[#73981D]"
          >
            {pending ? "Saving…" : "Save preferences"}
          </button>
        </div>
      </form>

      <Modal
        open={okOpen}
        onOpenChange={setOkOpen}
        title="Preferences Saved"
        description="Your buyer match preferences have been updated."
        layout="compact"
        action={{
          label: "Close",
          onClick: () => setOkOpen(false),
          variant: "primary",
        }}
        showDismiss={false}
        backdrop="none"
      >
        Your changes will be used to improve your matches.
      </Modal>
    </>
  );
}
