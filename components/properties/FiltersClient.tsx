"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Spinner from "@/components/reusable/Spinner";
import PriceCombo from "@/components/reusable/PriceCombo";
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

  // Debounce navigation
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedReplace = useCallback(
    (params: URLSearchParams, delay = 200) => {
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
    set("min_price", minPrice);
    set("max_price", maxPrice);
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

  // Options
  const cityOptions = CITIES.map((c) => ({ label: c, value: c }));
  const neighborhoodOptions = (CITIES as CityKey[]).flatMap((c) =>
    (NEIGHBORHOODS[c] ?? []).map((n) => ({ label: `${n} (${c})`, value: n }))
  );
  const bedsOptions = Array.from({ length: 8 }, (_, i) => i + 1).map((n) => ({
    label: `${n}+`,
    value: String(n),
  }));
  const bathsOptions = Array.from({ length: 6 }, (_, i) => i + 1).map((n) => ({
    label: `${n}+`,
    value: String(n),
  }));

  return (
    <div className="relative">
      {isPending && (
        <div className="absolute right-0 -top-8 flex items-center gap-2 text-sm text-[#0F172A]/70">
          <Spinner />
          <span>Updating…</span>
        </div>
      )}

      <div className="mx-auto grid w/full max-w-6xl grid-cols-1 gap-3 sm:grid-cols-12">
        {/* Keyword */}
        <div className="sm:col-span-4">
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
            className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#0F172A]/45 outline-none focus:ring-2 focus:ring-[#73981D33]"
          />
        </div>

        {/* City (combobox: typable/searchable) */}
        <div className="sm:col-span-2">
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

        {/* State (tiny input; you only support NY today) */}
        <div className="sm:col-span-1">
          <label className="mb-1 block text-sm font-medium text-[#0F172A]">
            State
          </label>
          <input
            id="state"
            name="state"
            value={state}
            onChange={(e) => {
              setState(e.target.value.toUpperCase().slice(0, 2));
              onChangeAuto();
            }}
            placeholder="NY"
            className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#0F172A]/45 outline-none focus:ring-2 focus:ring-[#73981D33]"
          />
        </div>

        {/* Neighborhood (combobox) */}
        <div className="sm:col-span-3">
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

        {/* Beds/Baths (combobox numeric; disabled for non-members) */}
        <div className="sm:col-span-1">
          <Combobox
            label="Beds"
            value={beds === "" ? "" : String(beds)}
            onChange={(v) => {
              setBeds(v === "" ? "" : Number(v));
              onChangeAuto();
            }}
            options={bedsOptions}
            placeholder=""
            allowCustom
            disabled={disableBedsBaths}
          />
        </div>
        <div className="sm:col-span-1">
          <Combobox
            label="Baths"
            value={baths === "" ? "" : String(baths)}
            onChange={(v) => {
              setBaths(v === "" ? "" : Number(v));
              onChangeAuto();
            }}
            options={bathsOptions}
            placeholder=""
            allowCustom
            disabled={disableBedsBaths}
          />
        </div>

        {/* Price min/max (formatted currency) */}
        <div className="sm:col-span-1">
          <PriceCombo
            id="min_price"
            name="min_price"
            label="Min $"
            value={minPrice}
            onChange={(n) => {
              setMinPrice(n);
              onChangeAuto();
            }}
          />
        </div>
        <div className="sm:col-span-1">
          <PriceCombo
            id="max_price"
            name="max_price"
            label="Max $"
            value={maxPrice}
            onChange={(n) => {
              setMaxPrice(n);
              onChangeAuto();
            }}
          />
        </div>

        {/* Sort (shadcn Select) + Reset */}
        <div className="sm:col-span-3 flex items-end gap-3">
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
              <SelectTrigger className="w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] focus:ring-2 focus:ring-[#73981D33]">
                <SelectValue placeholder="Trending" />
              </SelectTrigger>
              <SelectContent>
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
    </div>
  );
}
