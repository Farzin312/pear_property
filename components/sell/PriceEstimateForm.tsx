"use client";

import * as React from "react";
import Link from "next/link";
import { z } from "zod";
import { EstimateInputSchema } from "@/lib/zod/estimate";
import { Button } from "@/components/reusable/Button";
import Spinner from "@/components/properties/Spinner";
import { MapPin, ImageOff, X, CheckCircle2 } from "lucide-react";
import { createPortal } from "react-dom";

type EstimateInput = z.infer<typeof EstimateInputSchema>;

type AutocompleteItem = {
  id: string;
  placeId: string;
  label: string;
};

type PreviewPhase = "idle" | "loading" | "ready" | "unavailable";

/* ----------------------- utils ----------------------- */
function uuid(): string {
  return crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

/** Parse free-form address into atomic fields (best-effort). */
function parseFreeformAddress(input: string): {
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
} {
  const raw = (input || "").replace(/\s+/g, " ").trim();
  if (!raw) return { streetAddress: "", city: "", state: "NY", postalCode: "" };

  const STATE_MAP: Record<string, string> = {
    "new york": "NY",
    ny: "NY",
    "new jersey": "NJ",
    nj: "NJ",
    connecticut: "CT",
    ct: "CT",
  };
  const NYC_COUNTY_TO_BOROUGH: Record<string, string> = {
    "new york county": "Manhattan",
    "kings county": "Brooklyn",
    "queens county": "Queens",
    "bronx county": "Bronx",
    "richmond county": "Staten Island",
  };

  let streetAddress = "";
  let city = "";
  let state = "";
  let postalCode = "";

  const parts = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const p of parts) {
    const m = p.match(/\b(\d{5})(?:-\d{4})?\b/);
    if (m) {
      postalCode = m[1];
      break;
    }
  }

  const tail = parts.slice(-2).join(" ").toLowerCase();
  for (const k of Object.keys(STATE_MAP)) {
    if (tail.includes(k)) {
      state = STATE_MAP[k];
      break;
    }
  }
  if (!state) {
    const m = tail.match(/\b([A-Z]{2})\b/);
    if (m) state = m[1];
  }
  if (!state) state = "NY";

  streetAddress = parts[0] || "";

  if (parts.length >= 2) {
    const middle = parts.slice(1, parts.length - 1);
    const last = parts[parts.length - 1];
    const normalize = (s: string) => s.replace(/\bUSA\b/i, "").trim();
    let c = middle.length
      ? normalize(middle[middle.length - 1])
      : normalize(last);

    const lower = c.toLowerCase();
    for (const k of Object.keys(NYC_COUNTY_TO_BOROUGH)) {
      if (lower.includes(k)) {
        c = NYC_COUNTY_TO_BOROUGH[k];
        break;
      }
    }

    c = c
      .replace(new RegExp(`\\b${state}\\b`, "i"), "")
      .replace(/\b\d{5}(?:-\d{4})?\b/, "")
      .replace(/\s+/g, " ")
      .trim();

    city = c || city;
  }

  if (!city && parts.length >= 2) {
    const p1 = parts[1].toLowerCase();
    if (["nyc", "new york city"].includes(p1)) city = "New York";
    if (["queens", "jamaica"].includes(p1)) city = "Queens";
    if (["brooklyn"].includes(p1)) city = "Brooklyn";
    if (["bronx"].includes(p1)) city = "Bronx";
    if (["staten island"].includes(p1)) city = "Staten Island";
    if (["manhattan"].includes(p1)) city = "Manhattan";
  }

  return { streetAddress, city, state: state || "NY", postalCode };
}

/* ------------------ tiny modal (local) ---------------- */
function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    setNode(document.body);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    const { overflow, paddingRight } = document.body.style;
    const scrollBarW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollBarW > 0) document.body.style.paddingRight = `${scrollBarW}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [open]);

  if (!open || !node) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100000]">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div
        className="absolute inset-x-0 top-[6vh] mx-auto w-[min(92vw,640px)] max-h-[88vh] overflow-auto rounded-[20px] border border-slate-200 bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>,
    node
  );
}

/* ---------------------- component --------------------- */
const DEFAULTS: EstimateInput = {
  streetAddress: "",
  city: "",
  state: "NY",
  postalCode: "",
  propertyType: "House",
  bedrooms: 3,
  bathrooms: 2,
  interiorSqft: 1200,
  condition: "Average",
  recentRenovations: "None",
  yearBuilt: "",
  notes: "",
};

const focusRing =
  "outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.35)] focus:border-[#73981D]";

export default function PriceEstimateForm() {
  const [fullAddress, setFullAddress] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<AutocompleteItem[]>([]);
  const [fetching, setFetching] = React.useState(false);
  const [sessionToken] = React.useState(() => uuid());
  const dropdownRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const suppressNextParseRef = React.useRef(false);

  const [form, setForm] = React.useState<EstimateInput>({ ...DEFAULTS });
  const [errors, setErrors] = React.useState<
    Partial<Record<keyof EstimateInput, string>>
  >({});

  const [submitting, setSubmitting] = React.useState(false);
  const [resultOpen, setResultOpen] = React.useState(false);
  const [result, setResult] = React.useState<{
    low: number;
    high: number;
    rationale: string;
    area?: { label: string; low: number; high: number };
  } | null>(null);

  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [imgLoading, setImgLoading] = React.useState(false);
  const [previewPhase, setPreviewPhase] = React.useState<PreviewPhase>("idle");

  /* ---------- autocomplete ---------- */
  React.useEffect(() => {
    if (fullAddress.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      setFetching(true);
      try {
        const res = await fetch(
          `/api/google/places/autocomplete?input=${encodeURIComponent(
            fullAddress
          )}&session_token=${encodeURIComponent(sessionToken)}`
        );
        const list = res.ok ? ((await res.json()) as AutocompleteItem[]) : [];
        setSuggestions(list.slice(0, 6));
      } finally {
        setFetching(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [fullAddress, sessionToken]);

  React.useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const t = e.target as Node | null;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(t as Node) &&
        inputRef.current &&
        !inputRef.current.contains(t as Node)
      ) {
        setSuggestions([]);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSuggestions([]);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function applySuggestion(s: AutocompleteItem) {
    setSuggestions([]);
    setFullAddress(s.label);
    suppressNextParseRef.current = true; // <-- don't re-parse on the inevitable blur

    const res = await fetch(
      `/api/google/places/details?place_id=${encodeURIComponent(
        s.placeId
      )}&session_token=${encodeURIComponent(sessionToken)}`
    );

    const fallback = parseFreeformAddress(s.label);

    if (res.ok) {
      const d = (await res.json()) as {
        streetAddress?: string;
        city?: string;
        state?: string;
        postalCode?: string;
      };
      setForm((f) => ({
        ...f,
        streetAddress:
          d.streetAddress || fallback.streetAddress || f.streetAddress,
        city: d.city || fallback.city || f.city,
        state:
          (d.state as EstimateInput["state"]) ||
          (fallback.state as EstimateInput["state"]) ||
          f.state,
        postalCode: d.postalCode || fallback.postalCode || f.postalCode,
      }));
    } else {
      setForm((f) => ({ ...f, ...fallback }));
    }
  }

  function applyFullAddressToFields() {
    // If we just chose a suggestion, skip this blur parse once
    if (suppressNextParseRef.current) {
      suppressNextParseRef.current = false;
      return;
    }
    if (!fullAddress.trim()) return;

    const d = parseFreeformAddress(fullAddress);

    // Only write fields that have a non-empty value from the parse
    setForm((f) => ({
      ...f,
      streetAddress: d.streetAddress ? d.streetAddress : f.streetAddress,
      city: d.city ? d.city : f.city,
      state: (d.state as EstimateInput["state"]) || f.state,
      postalCode: d.postalCode ? d.postalCode : f.postalCode,
    }));
  }

  function update<K extends keyof EstimateInput>(
    key: K,
    value: EstimateInput[K]
  ) {
    setForm((f) => (f[key] === value ? f : { ...f, [key]: value }));
  }

  const numericInputProps = (
    key: keyof Pick<EstimateInput, "bedrooms" | "bathrooms" | "interiorSqft">
  ) => ({
    type: "text" as const,
    inputMode: "decimal" as const,
    pattern: "[0-9]*[.,]?[0-9]*",
    value: String(form[key] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.currentTarget.value;
      update(key, next as unknown as EstimateInput[typeof key]);
    },
  });

  function coerceNumbers(f: EstimateInput) {
    const toNum = (v: unknown) =>
      typeof v === "number" ? v : Number(String(v).replace(",", "."));
    return {
      ...f,
      bedrooms: toNum(f.bedrooms),
      bathrooms: toNum(f.bathrooms),
      interiorSqft: toNum(f.interiorSqft),
    } as EstimateInput;
  }

  function validate() {
    const parsed = EstimateInputSchema.safeParse(coerceNumbers(form));
    if (parsed.success) {
      setErrors({});
      return parsed.data;
    }
    const first = parsed.error.errors[0];
    if (first?.path?.[0]) {
      setErrors({ [first.path[0] as keyof EstimateInput]: first.message });
    }
    return null;
  }

  async function buildStreetViewPreview(f: EstimateInput) {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    setPreviewPhase("loading");
    setImgLoading(false);
    setPreviewUrl(null);
    if (!key || !f.streetAddress) {
      setPreviewPhase("unavailable");
      return;
    }

    const location = encodeURIComponent(
      `${f.streetAddress}, ${f.city} ${f.state} ${f.postalCode}`
    );
    try {
      const metaRes = await fetch(
        `https://maps.googleapis.com/maps/api/streetview/metadata?location=${location}&source=outdoor&key=${key}`
      );
      const meta = (await metaRes.json()) as { status?: string };
      if (meta?.status !== "OK") {
        setPreviewPhase("unavailable");
        setPreviewUrl(null);
        return;
      }
      const url = `https://maps.googleapis.com/maps/api/streetview?size=960x540&location=${location}&fov=80&pitch=0&source=outdoor&key=${key}`;
      setPreviewUrl(url);
      setImgLoading(true);
    } catch {
      setPreviewPhase("unavailable");
      setPreviewUrl(null);
      setImgLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuggestions([]);
    const valid = validate();
    if (!valid) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: valid }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(j?.error ?? `Request failed (${res.status})`);
      }
      const data = (await res.json()) as {
        low: number;
        high: number;
        rationale: string;
        area?: { label: string; low: number; high: number };
      };
      setResult(data);
      setResultOpen(true);
      await buildStreetViewPreview(valid);
    } catch (err) {
      setErrors({
        notes: (err as Error).message || "Unable to estimate right now.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="estimate-form"
      className="mx-auto my-10 w-full max-w-[980px] px-4 sm:px-6 md:px-0"
      aria-label="AI price estimate form"
    >
      <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-5 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#0F172A14] bg-[#F4FAE9] px-3 py-1 text-xs font-medium text-[#0F172A]">
            <CheckCircle2 className="h-4 w-4 text-[#73981D]" />
            Fast • Free • No sign-in required
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-900">
            Get your AI price estimate
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Use the full-address autocomplete or fill the fields manually. Need
            help?{" "}
            <Link
              href="#faq"
              className="font-medium underline underline-offset-4 hover:opacity-90"
            >
              Read the FAQ
            </Link>
            .
          </p>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="px-6 py-6">
          {/* Full address helper */}
          <div className="relative">
            <label
              htmlFor="full-address"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Full address (autocomplete helper)
            </label>
            <input
              ref={inputRef}
              id="full-address"
              type="text"
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              onBlur={applyFullAddressToFields}
              onFocus={() => {
                // re-open only if we have results; otherwise do nothing
                if (suggestions.length === 0) return;
                setSuggestions((s) => [...s]);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSuggestions([]);
              }}
              placeholder="e.g., 89-05 145th Street, Jamaica, NY 11435"
              className={`h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-900 placeholder:text-slate-400 ${focusRing}`}
              autoComplete="off"
              aria-autocomplete="list"
              aria-controls="addr-sugg"
            />
            {(fetching || suggestions.length > 0) && (
              <div
                ref={dropdownRef}
                id="addr-sugg"
                className="absolute left-0 right-0 z-[2000] mt-2 max-h-64 overflow-auto rounded-xl border border-slate-200 bg-white shadow-xl"
                role="listbox"
              >
                {fetching && (
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500">
                    <Spinner size={16} /> Searching addresses…
                  </div>
                )}
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
                    onMouseDown={(e) => {
                      // mousedown to run before input blur
                      e.preventDefault();
                      applySuggestion(s);
                    }}
                    role="option"
                    aria-selected={false}
                  >
                    <MapPin className="h-4 w-4 text-[#73981D]" aria-hidden />
                    <span className="truncate">{s.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Atomic fields */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Street address
              </label>
              <input
                type="text"
                value={form.streetAddress}
                onChange={(e) => update("streetAddress", e.currentTarget.value)}
                placeholder="89-05 145th Street"
                className={`h-11 w-full rounded-xl border ${
                  errors.streetAddress ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] text-slate-900 placeholder:text-slate-400 ${focusRing}`}
                autoComplete="off"
              />
              {errors.streetAddress && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.streetAddress}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                City / Borough
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => update("city", e.currentTarget.value)}
                placeholder="Jamaica"
                className={`h-11 w-full rounded-xl border ${
                  errors.city ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] ${focusRing}`}
                autoComplete="off"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600">{errors.city}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                State
              </label>
              <input
                type="text"
                value={form.state}
                onChange={(e) =>
                  update("state", e.currentTarget.value.toUpperCase())
                }
                placeholder="NY"
                className={`h-11 w-full rounded-xl border ${
                  errors.state ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] ${focusRing}`}
                autoComplete="off"
              />
              {errors.state && (
                <p className="mt-1 text-xs text-red-600">{errors.state}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                ZIP
              </label>
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => update("postalCode", e.currentTarget.value)}
                placeholder="11435"
                className={`h-11 w-full rounded-xl border ${
                  errors.postalCode ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] ${focusRing}`}
                autoComplete="off"
              />
              {errors.postalCode && (
                <p className="mt-1 text-xs text-red-600">{errors.postalCode}</p>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Property type
              </label>
              <select
                value={form.propertyType}
                onChange={(e) =>
                  update(
                    "propertyType",
                    e.currentTarget.value as EstimateInput["propertyType"]
                  )
                }
                className={`h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] ${focusRing}`}
              >
                {["House", "Condo", "Co-op", "Multi-family", "Townhouse"].map(
                  (o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Condition
              </label>
              <select
                value={form.condition}
                onChange={(e) =>
                  update(
                    "condition",
                    e.currentTarget.value as EstimateInput["condition"]
                  )
                }
                className={`h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] ${focusRing}`}
              >
                {["Excellent", "Good", "Average", "Needs work"].map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Bedrooms
              </label>
              <input
                {...numericInputProps("bedrooms")}
                placeholder="3"
                className={`h-11 w-full rounded-xl border ${
                  errors.bedrooms ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] ${focusRing}`}
              />
              {errors.bedrooms && (
                <p className="mt-1 text-xs text-red-600">{errors.bedrooms}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Bathrooms
              </label>
              <input
                {...numericInputProps("bathrooms")}
                placeholder="2"
                className={`h-11 w-full rounded-xl border ${
                  errors.bathrooms ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] ${focusRing}`}
              />
              {errors.bathrooms && (
                <p className="mt-1 text-xs text-red-600">{errors.bathrooms}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Interior sqft
              </label>
              <input
                {...numericInputProps("interiorSqft")}
                placeholder="1200"
                className={`h-11 w-full rounded-xl border ${
                  errors.interiorSqft ? "border-red-300" : "border-slate-300"
                } bg-white px-4 text-[15px] ${focusRing}`}
              />
              {errors.interiorSqft && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.interiorSqft}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Year built (optional)
              </label>
              <input
                type="text"
                value={form.yearBuilt}
                onChange={(e) => update("yearBuilt", e.currentTarget.value)}
                placeholder="1960"
                className={`h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] ${focusRing}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Recent renovations (optional)
              </label>
              <input
                type="text"
                value={form.recentRenovations}
                onChange={(e) =>
                  update("recentRenovations", e.currentTarget.value)
                }
                placeholder="e.g., kitchen 2022, bath 2021"
                className={`h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] ${focusRing}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-800">
                Notes (optional)
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.currentTarget.value)}
                placeholder="Corner lot, south exposure, parking, rental income…"
                className={`w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] ${focusRing}`}
              />
            </div>
          </div>

          {/* Submit */}
          <div className="mt-6 flex items-center justify-between">
            <Link
              href="#faq"
              className="text-sm font-medium text-[#0F172A] underline underline-offset-4 hover:opacity-80"
            >
              Read FAQ
            </Link>
            <Button
              variant="primary"
              size="lg"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size={16} /> Estimating…
                </span>
              ) : (
                "Get estimate"
              )}
            </Button>
          </div>

          {/* footnote */}
          <p className="mt-4 text-xs text-slate-500">
            Estimates are for guidance only and not an appraisal. For precision,
            consult a licensed real estate professional.
          </p>
        </form>
      </div>

      {/* Result modal (only popup in the flow) */}
      <Modal open={resultOpen} onClose={() => setResultOpen(false)}>
        <div className="flex items-center justify-between px-4 py-3 sm:px-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0F172A14] bg-[#F4FAE9] px-3 py-1 text-xs font-medium text-[#0F172A]">
            <CheckCircle2 className="h-4 w-4 text-[#73981D]" /> Estimate ready
          </div>
          <button
            type="button"
            onClick={() => setResultOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-slate-600" />
          </button>
        </div>

        {/* Optional Street View */}
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Property preview"
            className="h-[200px] w-full object-cover sm:h-[240px]"
            onLoad={() => {
              setImgLoading(false);
              setPreviewPhase("ready");
            }}
            onError={() => {
              setImgLoading(false);
              setPreviewPhase("unavailable");
              setPreviewUrl(null);
            }}
          />
        ) : (
          <div className="h-[140px] w-full bg-gradient-to-br from-slate-50 to-slate-100 sm:h-[160px]" />
        )}
        {imgLoading && (
          <div className="flex -mt-[140px] h-[140px] w-full items-center justify-center bg-white/50 sm:-mt-[160px] sm:h-[160px]">
            <Spinner />
          </div>
        )}
        {!previewUrl && previewPhase === "unavailable" && (
          <div className="flex h-[140px] w-full items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 sm:h-[160px]">
            <div className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-center shadow-sm">
              <ImageOff
                className="mx-auto mb-1 h-5 w-5 text-slate-400"
                aria-hidden
              />
              <p className="text-xs font-medium text-slate-700">
                No preview available
              </p>
            </div>
          </div>
        )}

        {/* Numbers + actions */}
        <div className="p-5 sm:p-6">
          {result && (
            <>
              <h3 className="mt-1 text-2xl font-semibold text-[#0F172A]">
                Estimated range
              </h3>
              <p className="mt-1 text-4xl font-extrabold tracking-tight text-[#0F172A]">
                ${result.low.toLocaleString()} – ${result.high.toLocaleString()}
              </p>
              <p className="mt-3 text-sm leading-6 text-[#0F172A]/75">
                {result.rationale}
              </p>
              {result.area && (
                <p className="mt-3 text-xs text-[#0F172A]/65">
                  {result.area.label}: ${result.area.low.toLocaleString()} – $
                  {result.area.high.toLocaleString()}
                </p>
              )}
            </>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button variant="accent" onClick={() => setResultOpen(false)}>
              Edit details
            </Button>
            <Button variant="primary" size="lg">
              <Link href="/auth/login" aria-label="List your property">
                List your property
              </Link>
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
