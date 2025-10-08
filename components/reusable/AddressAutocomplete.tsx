"use client";

import * as React from "react";
import { MapPin, Loader2 } from "lucide-react";

/** Reuses the exact autocomplete/details flow you already have on /sell. */
export type AddressFields = {
  address_line1: string;
  city: string;
  state_region: string;
  postal_code: string;
};

type AutocompleteItem = {
  id: string;
  placeId: string;
  label: string;
};

function uuid(): string {
  return crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

/** Best-effort parser for manual/free-form input (same approach as Sell). */
function parseFreeformAddress(input: string): AddressFields {
  const raw = (input || "").replace(/\s+/g, " ").trim();
  if (!raw)
    return { address_line1: "", city: "", state_region: "NY", postal_code: "" };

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

  let address_line1 = "";
  let city = "";
  let state_region = "";
  let postal_code = "";

  const parts = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const p of parts) {
    const m = p.match(/\b(\d{5})(?:-\d{4})?\b/);
    if (m) {
      postal_code = m[1];
      break;
    }
  }

  const tail = parts.slice(-2).join(" ").toLowerCase();
  for (const k of Object.keys(STATE_MAP)) {
    if (tail.includes(k)) {
      state_region = STATE_MAP[k];
      break;
    }
  }
  if (!state_region) {
    const m = tail.match(/\b([A-Z]{2})\b/);
    if (m) state_region = m[1];
  }
  if (!state_region) state_region = "NY";

  address_line1 = parts[0] || "";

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
      .replace(new RegExp(`\\b${state_region}\\b`, "i"), "")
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

  return { address_line1, city, state_region, postal_code };
}

export default function AddressAutocomplete({
  label = "Full address (autocomplete helper)",
  placeholder = "e.g., 89-05 145th Street, Jamaica, NY 11435",
  initialFullAddress = "",
  onApply,
}: {
  label?: string;
  placeholder?: string;
  initialFullAddress?: string;
  /** Called with fields parsed from the chosen suggestion or typed address. */
  onApply: (fields: Partial<AddressFields>) => void;
}) {
  const [fullAddress, setFullAddress] = React.useState(initialFullAddress);
  const [suggestions, setSuggestions] = React.useState<AutocompleteItem[]>([]);
  const [fetching, setFetching] = React.useState(false);
  const [sessionToken] = React.useState(() => uuid());
  const dropdownRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const suppressNextParseRef = React.useRef(false);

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
    suppressNextParseRef.current = true;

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
      onApply({
        address_line1: d.streetAddress || fallback.address_line1,
        city: d.city || fallback.city,
        state_region: (d.state as string) || fallback.state_region,
        postal_code: d.postalCode || fallback.postal_code,
      });
    } else {
      onApply(fallback);
    }
  }

  function applyOnBlur() {
    if (suppressNextParseRef.current) {
      suppressNextParseRef.current = false;
      return;
    }
    if (!fullAddress.trim()) return;
    const parsed = parseFreeformAddress(fullAddress);
    onApply(parsed);
  }

  return (
    <div className="relative">
      <label className="mb-1 block text-sm text-[#475569]">{label}</label>
      <input
        ref={inputRef}
        type="text"
        value={fullAddress}
        onChange={(e) => setFullAddress(e.currentTarget.value)}
        onBlur={applyOnBlur}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.35)] focus:border-[#73981D]"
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
              <Loader2 className="h-4 w-4 animate-spin" /> Searching addresses…
            </div>
          )}
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
              onMouseDown={(e) => {
                e.preventDefault(); // before input blur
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
      <p className="mt-1 text-xs text-[#475569]">
        Google is for autocomplete only. Please verify the fields below—we save
        exactly what you enter.
      </p>
    </div>
  );
}
