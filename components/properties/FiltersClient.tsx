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

type Filters = {
  q?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  beds?: number;
  baths?: number;
  sort?: "trending" | "price_low" | "price_high";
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
  disableBedsBaths,
}: {
  initial: Filters;
  disableBedsBaths?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Local state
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
  const [sort, setSort] = useState<Filters["sort"]>(initial.sort ?? "trending");

  // Auth-required modal (Beds/Baths/Price)
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const requireBuyer = useCallback(() => setAuthModalOpen(true), []);

  // Debounce navigation
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedReplace = useCallback(
    (params: URLSearchParams, delay = 160) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        startTransition(() => {
          router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        });
      }, delay);
    },
    [router, pathname, startTransition]
  );

  const buildParams = useCallback(() => {
    const sp = new URLSearchParams(searchParams?.toString() ?? "");
    const set = (k: string, v?: string | number | "") => {
      if (v === "" || v === undefined || v === null) sp.delete(k);
      else sp.set(k, String(v));
    };
    set("q", q);
    set("city", city);
    set("state", state);
    set("neighborhood", neighborhood);
    set("beds", disableBedsBaths ? "" : beds);
    set("baths", disableBedsBaths ? "" : baths);
    // Prevent non-buyers from using price filters
    set("min_price", disableBedsBaths ? "" : minPrice);
    set("max_price", disableBedsBaths ? "" : maxPrice);
    set("sort", sort ?? "trending");
    set("page", 1);
    return sp;
  }, [
    searchParams,
    q,
    city,
    state,
    neighborhood,
    beds,
    baths,
    minPrice,
    maxPrice,
    sort,
    disableBedsBaths,
  ]);

  const onChangeAuto = useCallback(() => {
    debouncedReplace(buildParams());
  }, [debouncedReplace, buildParams]);

  const onReset = useCallback(() => {
    startTransition(() => router.replace(pathname, { scroll: false }));
  }, [router, pathname, startTransition]);

  // keep URL ↔ state in sync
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
    setSort((searchParams.get("sort") as Filters["sort"]) ?? "trending");
  }, [searchParams]);

  // Options (prepend "Any" to allow deselect)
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

  // Price suggestions
  const priceSteps = buildPriceSteps({ min: 0, max: 5_000_000, step: 25_000 });

  return (
    <div className="relative">
      {/* Full-screen centered spinner during pending nav */}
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

      {/* Responsive, no-overlap grid:
          - auto-fit with a sane min width prevents crowding
          - fields wrap cleanly on smaller screens
       */}
      <div className="mx-auto grid w/full max-w-6xl grid-cols-1 gap-3 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
        {/* Keyword (allow it to grow) */}
        <div className="col-span-1 md:col-[auto]">
          <label
            htmlFor="q"
            className="mb-1 block text-sm font-medium text-[#0F172A]"
          >
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              onChangeAuto();
            }}
            placeholder="Neighborhood, headline, or keyword"
            className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#0F172A]/45 outline-none focus:ring-2 focus:ring-[#73981D33] min-h-[44px]"
          />
        </div>

        {/* City (combobox) */}
        <div>
          <Combobox
            label="City"
            placeholder="e.g., Brooklyn"
            value={city}
            onChange={(v) => {
              setCity(v);
              onChangeAuto();
            }}
            options={cityOptions}
            allowCustom
          />
        </div>

        {/* State (select w/ all 50; NY default; “Any” clears) */}
        <div>
          <label className="mb-1 block text-sm font-medium text-[#0F172A]">
            State
          </label>
          <Select
            value={state} // default is "NY" if param absent
            onValueChange={(v: string) => {
              if (v === "__clear__") {
                setState(""); // clear selection
              } else {
                setState(v);
              }
              onChangeAuto();
            }}
          >
            <SelectTrigger className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] focus:ring-2 focus:ring-[#73981D33] min-h-[44px]">
              {/* If cleared, show "Any" via placeholder */}
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border border-[#0F172A14] bg-white shadow-xl">
              {/* Non-empty value sentinel to clear */}
              <SelectItem value="__clear__">Any (Clear)</SelectItem>

              {STATES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label} <span className="text-[#475569]">({s.value})</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Neighborhood (combobox) */}
        <div>
          <Combobox
            label="Neighborhood"
            placeholder="e.g., Astoria"
            value={neighborhood}
            onChange={(v) => {
              setNeighborhood(v);
              onChangeAuto();
            }}
            options={neighborhoodOptions}
            allowCustom
          />
        </div>

        {/* Beds/Baths (auth-gated UI) */}
        <div className="relative">
          <Combobox
            label="Beds"
            value={beds === "" ? "" : String(beds)}
            onChange={(v) => {
              setBeds(v === "" ? "" : Number(v));
              onChangeAuto();
            }}
            options={bedsOptions}
            placeholder="Any"
            allowCustom
            disabled={disableBedsBaths}
          />
          {disableBedsBaths && (
            // Capture clicks to show modal even though the control is disabled
            <button
              type="button"
              aria-label="Beds requires buyer access"
              onClick={requireBuyer}
              className="absolute inset-0 z-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#73981D33]"
            />
          )}
        </div>

        <div className="relative">
          <Combobox
            label="Baths"
            value={baths === "" ? "" : String(baths)}
            onChange={(v) => {
              setBaths(v === "" ? "" : Number(v));
              onChangeAuto();
            }}
            options={bathsOptions}
            placeholder="Any"
            allowCustom
            disabled={disableBedsBaths}
          />
          {disableBedsBaths && (
            <button
              type="button"
              aria-label="Baths requires buyer access"
              onClick={requireBuyer}
              className="absolute inset-0 z-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#73981D33]"
            />
          )}
        </div>

        {/* Price Min/Max (auth-gated like Beds/Baths; wide enough to prevent truncation) */}
        <div className="relative">
          <PriceCombo
            id="min_price"
            label="Min $"
            value={minPrice}
            onChange={(n) => {
              setMinPrice(n);
              onChangeAuto();
            }}
            steps={priceSteps}
            placeholder="Any"
            minWidthClass="min-w-[11.5rem]"
            disabled={disableBedsBaths}
          />
          {disableBedsBaths && (
            <button
              type="button"
              aria-label="Price filters require buyer access"
              onClick={requireBuyer}
              className="absolute inset-0 z-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#73981D33]"
            />
          )}
        </div>

        <div className="relative">
          <PriceCombo
            id="max_price"
            label="Max $"
            value={maxPrice}
            onChange={(n) => {
              setMaxPrice(n);
              onChangeAuto();
            }}
            steps={priceSteps}
            placeholder="Any"
            minWidthClass="min-w-[11.5rem]"
            disabled={disableBedsBaths}
          />
          {disableBedsBaths && (
            <button
              type="button"
              aria-label="Price filters require buyer access"
              onClick={requireBuyer}
              className="absolute inset-0 z-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#73981D33]"
            />
          )}
        </div>

        {/* Sort + Reset */}
        <div className="flex items-end gap-3">
          <div className="w-full">
            <label className="mb-1 block text-sm font-medium text-[#0F172A]">
              Sort
            </label>
            <Select
              value={sort}
              onValueChange={(v: string) => {
                setSort(v as Filters["sort"]);
                onChangeAuto();
              }}
            >
              <SelectTrigger className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] focus:ring-2 focus:ring-[#73981D33] min-h-[44px]" />
              <SelectContent className="rounded-xl border border-[#0F172A14] bg-white shadow-xl">
                <SelectItem value="trending">Trending</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="accent"
            className="shrink-0 text-[#0F172A] hover:bg-[#0F172A0D]"
            onClick={onReset}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Professional auth modal */}
      <Modal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        title="Buyer-only filters"
        description="Sign in to use beds, baths, and price filters."
        layout="compact"
        showDismiss={false}
        action={{
          label: "Sign in",
          onClick: () => router.push("/auth/login"),
        }}
      >
        <div className="mt-2 text-center">
          <button
            type="button"
            onClick={() => router.push("/pricing")}
            className="text-xs text-[#73981D] underline underline-offset-2 hover:opacity-80"
          >
            View buyer plans
          </button>
        </div>
      </Modal>
    </div>
  );
}
