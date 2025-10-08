"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Spinner from "@/components/reusable/Spinner";
import PriceCombo, { buildPriceSteps } from "@/components/reusable/PriceCombo";
import { CITIES, NEIGHBORHOODS, type CityKey } from "@/app/data/locations";
import { Button } from "@/components/reusable/Button";
import { Combobox } from "@/components/reusable/Combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/reusable/select";
import Modal from "@/components/reusable/Modal";
import { Search as SearchIcon, Lock } from "lucide-react";

type Filters = {
  q?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  beds?: number;
  baths?: number;
  sort?: "trending" | "price_low" | "price_high" | "latest";
  page?: number;
  per_page?: number;
};

const STATES: { label: string; value: string }[] = [
  { label: "Alabama", value: "AL" },
  { label: "Alaska", value: "AK" },
  { label: "Arizona", value: "AZ" },
  { label: "Arkansas", value: "AR" },
  { label: "California", value: "CA" },
  { label: "Colorado", value: "CO" },
  { label: "Connecticut", value: "CT" },
  { label: "Delaware", value: "DE" },
  { label: "Florida", value: "FL" },
  { label: "Georgia", value: "GA" },
  { label: "Hawaii", value: "HI" },
  { label: "Idaho", value: "ID" },
  { label: "Illinois", value: "IL" },
  { label: "Indiana", value: "IN" },
  { label: "Iowa", value: "IA" },
  { label: "Kansas", value: "KS" },
  { label: "Kentucky", value: "KY" },
  { label: "Louisiana", value: "LA" },
  { label: "Maine", value: "ME" },
  { label: "Maryland", value: "MD" },
  { label: "Massachusetts", value: "MA" },
  { label: "Michigan", value: "MI" },
  { label: "Minnesota", value: "MN" },
  { label: "Mississippi", value: "MS" },
  { label: "Missouri", value: "MO" },
  { label: "Montana", value: "MT" },
  { label: "Nebraska", value: "NE" },
  { label: "Nevada", value: "NV" },
  { label: "New Hampshire", value: "NH" },
  { label: "New Jersey", value: "NJ" },
  { label: "New Mexico", value: "NM" },
  { label: "New York", value: "NY" },
  { label: "North Carolina", value: "NC" },
  { label: "North Dakota", value: "ND" },
  { label: "Ohio", value: "OH" },
  { label: "Oklahoma", value: "OK" },
  { label: "Oregon", value: "OR" },
  { label: "Pennsylvania", value: "PA" },
  { label: "Rhode Island", value: "RI" },
  { label: "South Carolina", value: "SC" },
  { label: "South Dakota", value: "SD" },
  { label: "Tennessee", value: "TN" },
  { label: "Texas", value: "TX" },
  { label: "Utah", value: "UT" },
  { label: "Vermont", value: "VT" },
  { label: "Virginia", value: "VA" },
  { label: "Washington", value: "WA" },
  { label: "West Virginia", value: "WV" },
  { label: "Wisconsin", value: "WI" },
  { label: "Wyoming", value: "WY" },
];

export default function FiltersClient({
  initial,
  locked = false, // 🔒 lock all filters except Search for non-buyer viewers
}: {
  initial: Filters;
  locked?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Local state (kept in sync with URL)
  const [q, setQ] = useState(initial.q ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [state, setState] = useState(initial.state ?? "NY");
  const [neighborhood, setNeighborhood] = useState(initial.neighborhood ?? "");
  const [beds, setBeds] = useState<number | "">(
    typeof initial.beds === "number" ? initial.beds : ""
  );
  const [baths, setBaths] = useState<number | "">(
    typeof initial.baths === "number" ? initial.baths : ""
  );
  const [minPrice, setMinPrice] = useState<number | "">(
    typeof initial.min_price === "number" ? initial.min_price : ""
  );
  const [maxPrice, setMaxPrice] = useState<number | "">(
    typeof initial.max_price === "number" ? initial.max_price : ""
  );
  const [sort, setSort] = useState<Filters["sort"]>(
    initial.sort ??
      (initial.q || initial.city || initial.state || initial.neighborhood
        ? "trending"
        : "latest")
  );

  // Auth modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const openAuth = useCallback(() => setAuthModalOpen(true), []);

  // URL -> local state
  useEffect(() => {
    setQ(searchParams.get("q") ?? "");
    setCity(searchParams.get("city") ?? "");
    setState(searchParams.get("state") ?? "NY");
    setNeighborhood(searchParams.get("neighborhood") ?? "");
    setBeds(searchParams.get("beds") ? Number(searchParams.get("beds")) : "");
    setBaths(
      searchParams.get("baths") ? Number(searchParams.get("baths")) : ""
    );
    setMinPrice(
      searchParams.get("min_price") ? Number(searchParams.get("min_price")) : ""
    );
    setMaxPrice(
      searchParams.get("max_price") ? Number(searchParams.get("max_price")) : ""
    );
    setSort((searchParams.get("sort") as Filters["sort"]) ?? "latest");
  }, [searchParams]);

  // Build params (search-only if locked)
  const buildParamsFromLocal = useCallback(() => {
    const sp = new URLSearchParams();
    const set = (k: string, v?: string | number | "") => {
      if (v === "" || v === undefined || v === null) return;
      sp.set(k, String(v));
    };

    set("q", q?.trim());

    if (!locked) {
      set("city", city?.trim());
      set("state", state?.trim());
      set("neighborhood", neighborhood?.trim());
      set("beds", beds);
      set("baths", baths);
      set("min_price", minPrice);
      set("max_price", maxPrice);
      set("sort", sort ?? "trending");
    }

    set("page", 1);
    return sp;
  }, [
    q,
    city,
    state,
    neighborhood,
    beds,
    baths,
    minPrice,
    maxPrice,
    sort,
    locked,
  ]);

  const hasAnyAllowedInput = useCallback(() => {
    if (q && q.trim() !== "") return true;
    if (locked) return false;
    if (city || state || neighborhood) return true;
    if (beds !== "" || baths !== "" || minPrice !== "" || maxPrice !== "")
      return true;
    return false;
  }, [q, locked, city, state, neighborhood, beds, baths, minPrice, maxPrice]);

  const applyNow = useCallback(() => {
    if (!hasAnyAllowedInput()) return;
    const params = buildParamsFromLocal();
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }, [buildParamsFromLocal, pathname, router, hasAnyAllowedInput]);

  const onReset = useCallback(() => {
    startTransition(() => router.replace(pathname, { scroll: false }));
  }, [router, pathname]);

  // Options
  const cityOptions = [
    { label: "Any", value: "" },
    ...CITIES.map((c) => ({ label: c, value: c })),
  ];
  const neighborhoodOptions = [
    { label: "Any", value: "" },
    ...(CITIES as CityKey[]).flatMap((c) =>
      (NEIGHBORHOODS[c] ?? []).map((n) => ({ label: `${n} (${c})`, value: n }))
    ),
  ];
  const bedsOptions = [
    { label: "Any", value: "" },
    ...Array.from({ length: 8 }, (_, i) => i + 1).map((n) => ({
      label: `${n}+`,
      value: String(n),
    })),
  ];
  const bathsOptions = [
    { label: "Any", value: "" },
    ...Array.from({ length: 6 }, (_, i) => i + 1).map((n) => ({
      label: `${n}+`,
      value: String(n),
    })),
  ];

  const priceSteps = buildPriceSteps({ min: 0, max: 5_000_000, step: 25_000 });
  const formRef = useRef<HTMLFormElement | null>(null);

  /**
   * FieldGate
   * - Adds blur/opacity to the field when locked.
   * - Places a click-catcher overlay that ONLY covers the input box (not the label).
   * - Shows green ring on the box before opening the auth modal.
   *
   * Use hasExternalLabel=true when the label is rendered in THIS file (e.g., Select/Sort/State).
   * For components with an internal label (Combobox, PriceCombo), leave hasExternalLabel=false
   * and we offset the overlay's top to sit below the internal label.
   */
  const FieldGate: React.FC<{
    children: React.ReactNode;
    label?: string;
    locked: boolean;
    hasExternalLabel?: boolean;
  }> = ({ children, locked, hasExternalLabel = false }) => {
    return (
      <div className="relative">
        {/* Visual blur/desaturate of the control when locked (labels remain crisp) */}
        <div
          className={[
            "rounded-xl",
            locked ? "opacity-60 saturate-75 pointer-events-none" : "",
          ].join(" ")}
        >
          {children}
        </div>

        {locked && (
          <button
            type="button"
            onClick={openAuth}
            aria-label="Buyer members only"
            // The overlay only covers the input box:
            // - For external labels: mount overlay on top of the control area by absolutely wrapping JUST the control.
            // - For internal labels: start a bit lower so the label isn’t outlined.
            className={[
              "absolute left-0 right-0 z-10 rounded-xl",
              hasExternalLabel
                ? "top-[1.95rem] bottom-0" // label (mb-1) ≈ 1.95rem from top in our layout
                : "top-[1.95rem] bottom-0", // Combobox/PriceCombo have internal labels; same offset works visually
              // ring shown only on focus-visible for accessibility
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D66] focus-visible:ring-offset-0",
            ].join(" ")}
          />
        )}
      </div>
    );
  };

  return (
    <div className="relative">
      {isPending && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-40 grid place-items-center bg-white/40 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#0F172A14] bg-white px-4 py-3 shadow-lg">
            <Spinner />
            <span className="text-[#0F172A]/80 text-sm">Updating…</span>
          </div>
        </div>
      )}

      {/* FORM wrapper to allow Enter-submit from search input */}
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          applyNow();
        }}
        className="mx-auto w-full max-w-6xl"
      >
        {/* Responsive, wrapping grid */}
        <div className="grid grid-cols-1 gap-3 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
          {/* Search — always enabled */}
          <div>
            <label
              htmlFor="q"
              className="mb-1 block text-sm font-medium text-[#0F172A]"
            >
              Search
            </label>
            <input
              id="q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Neighborhood, headline, or keyword"
              className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#0F172A]/45 outline-none focus:ring-2 focus:ring-[#73981D33] min-h-[44px]"
            />
          </div>

          {/* City (Combobox renders its own label) */}
          <FieldGate locked={locked}>
            <Combobox
              label="City"
              placeholder="e.g., Brooklyn"
              value={city}
              onChange={setCity}
              options={cityOptions}
              allowCustom
              disabled={locked}
            />
          </FieldGate>

          {/* State (external label) */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#0F172A]">
              State
            </label>
            <FieldGate locked={locked} hasExternalLabel>
              <Select
                value={state}
                onValueChange={(v: string) =>
                  setState(v === "__clear__" ? "" : v)
                }
                disabled={locked}
              >
                <SelectTrigger className="w/full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] focus:ring-2 focus:ring-[#73981D33] min-h-[44px]">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-[#0F172A14] bg-white shadow-xl">
                  <SelectItem value="__clear__">Any (Clear)</SelectItem>
                  {STATES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}{" "}
                      <span className="text-[#475569]">({s.value})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldGate>
          </div>

          {/* Neighborhood (Combobox) */}
          <FieldGate locked={locked}>
            <Combobox
              label="Neighborhood"
              placeholder="e.g., Astoria"
              value={neighborhood}
              onChange={setNeighborhood}
              options={neighborhoodOptions}
              allowCustom
              disabled={locked}
            />
          </FieldGate>

          {/* Beds (Combobox) */}
          <FieldGate locked={locked}>
            <Combobox
              label="Beds"
              value={beds === "" ? "" : String(beds)}
              onChange={(v) => setBeds(v === "" ? "" : Number(v))}
              options={bedsOptions}
              placeholder="Any"
              allowCustom
              disabled={locked}
            />
          </FieldGate>

          {/* Baths (Combobox) */}
          <FieldGate locked={locked}>
            <Combobox
              label="Baths"
              value={baths === "" ? "" : String(baths)}
              onChange={(v) => setBaths(v === "" ? "" : Number(v))}
              options={bathsOptions}
              placeholder="Any"
              allowCustom
              disabled={locked}
            />
          </FieldGate>

          {/* Min / Max (PriceCombo renders its own label) */}
          <FieldGate locked={locked}>
            <PriceCombo
              id="min_price"
              label="Min $"
              value={minPrice}
              onChange={setMinPrice}
              steps={priceSteps}
              placeholder="Any"
              minWidthClass="min-w-[11.5rem]"
              disabled={locked}
            />
          </FieldGate>

          <FieldGate locked={locked}>
            <PriceCombo
              id="max_price"
              label="Max $"
              value={maxPrice}
              onChange={setMaxPrice}
              steps={priceSteps}
              placeholder="Any"
              minWidthClass="min-w-[11.5rem]"
              disabled={locked}
            />
          </FieldGate>

          {/* Sort (external label) */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#0F172A]">
              Sort
            </label>
            <FieldGate locked={locked} hasExternalLabel>
              <Select
                value={sort}
                onValueChange={(v: string) => setSort(v as Filters["sort"])}
                disabled={locked}
              >
                <SelectTrigger className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] focus:ring-2 focus:ring-[#73981D33] min-h-[44px]" />
                <SelectContent className="rounded-xl border border-[#0F172A14] bg-white shadow-xl">
                  <SelectItem value="latest">Latest</SelectItem>
                  <SelectItem value="trending">Trending</SelectItem>
                  <SelectItem value="price_low">Price: Low to High</SelectItem>
                  <SelectItem value="price_high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </FieldGate>
          </div>

          {/* Actions toolbar */}
          <div className="col-span-full mt-1 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#0F172A14] bg-white/80 px-3.5 py-3 shadow-sm backdrop-blur-sm">
            <span className="mr-auto inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white px-2.5 py-1 text-[12px] font-medium text-[#475569]">
              {locked ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#D97913]" />
                  Filters locked — sign in as buyer to use
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#73981D]" />
                  {hasAnyAllowedInput()
                    ? "Ready to search"
                    : "Type a search or choose filters"}
                </>
              )}
            </span>

            <Button
              type="button"
              variant="accent"
              className="text-[#0F172A] hover:bg-[#0F172A0D]"
              onClick={onReset}
            >
              Reset
            </Button>

            {/* Brand Search CTA */}
            <button
              type="submit"
              disabled={!hasAnyAllowedInput()}
              aria-disabled={!hasAnyAllowedInput()}
              className={[
                "inline-flex items-center rounded-2xl px-4 py-2.5 text-[15px] font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                hasAnyAllowedInput()
                  ? "bg-[linear-gradient(90deg,#73981D,#D97913)] shadow-[0_8px_24px_rgba(217,121,19,0.25)] hover:brightness-[0.98]"
                  : "bg-[#0F172A1A] text-[#0F172A80] cursor-not-allowed",
              ].join(" ")}
            >
              <SearchIcon className="mr-2 h-4 w-4" />
              Search
            </button>
          </div>
        </div>
      </form>

      {/* Buyer-only modal */}
      <Modal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        title="Filters are for buyer members"
        description="Log in or sign up to unlock beds, baths, price, and more."
        layout="compact"
        showDismiss={false}
        backdrop="none"
      >
        <div className="mt-3 flex flex-col gap-2">
          <Button
            variant="accent"
            className="w-full"
            onClick={() => router.push("/auth/login")}
          >
            Log in & upgrade to buyer
          </Button>
          <Button
            variant="primary"
            className="w-full"
            onClick={() => router.push("/auth/sign-up")}
          >
            Sign up & become a member
          </Button>
        </div>
      </Modal>
    </div>
  );
}
