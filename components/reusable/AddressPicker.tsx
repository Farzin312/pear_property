"use client";

import * as React from "react";

type StructuredAddress = {
  fullAddress: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
};

type Suggestion = { id: string; placeId: string; label: string };

function cn(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ");
}

function useDebounced<T>(value: T, delay = 200) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function newSessionToken() {
  // Lightweight session token for Places v1
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

export default function AddressPicker({
  label = "Property address",
  placeholder = "Start typing a full address…",
  value,
  onChange,
  required,
  helpText = "For best accuracy, use Google’s suggested address.",
  className,
}: {
  label?: string;
  placeholder?: string;
  value: StructuredAddress | null;
  onChange: (addr: StructuredAddress | null) => void;
  required?: boolean;
  helpText?: string;
  className?: string;
}) {
  const [sessionToken, setSessionToken] =
    React.useState<string>(newSessionToken);
  const [input, setInput] = React.useState<string>(value?.fullAddress ?? "");
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<Suggestion[]>([]);
  const [highlight, setHighlight] = React.useState<number>(-1);
  const debounced = useDebounced(input, 180);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  // Fetch suggestions
  React.useEffect(() => {
    let cancelled = false;
    async function run() {
      const q = debounced.trim();
      if (q.length < 3) {
        setSuggestions([]);
        setOpen(false);
        return;
      }
      setLoading(true);
      try {
        const url = `/api/google/places/autocomplete?input=${encodeURIComponent(
          q
        )}&session_token=${encodeURIComponent(sessionToken)}`;
        const res = await fetch(url, { method: "GET" });
        if (!res.ok) throw new Error("Failed autocomplete");
        const data = (await res.json()) as Suggestion[];
        if (!cancelled) {
          setSuggestions(data);
          setOpen(Boolean(data.length));
          setHighlight(data.length ? 0 : -1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setOpen(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [debounced, sessionToken]);

  // Select a suggestion
  async function selectSuggestion(idx: number) {
    const sug = suggestions[idx];
    if (!sug) return;

    setLoading(true);
    try {
      const url = `/api/google/places/details?place_id=${encodeURIComponent(
        sug.placeId
      )}&session_token=${encodeURIComponent(sessionToken)}`;
      const res = await fetch(url, { method: "GET" });
      const details = (await res.json()) as {
        streetAddress?: string;
        city?: string;
        state?: string;
        postalCode?: string;
      };

      // Build our shape (we don’t have lat/lng from this route: that’s fine,
      // and consistent with your current schema usage; if you add it server-side
      // later, it will just fill in here).
      const addr: StructuredAddress = {
        fullAddress: sug.label,
        address_line1: details.streetAddress || null,
        address_line2: value?.address_line2 ?? null,
        city: details.city || null,
        state_region: details.state || null,
        postal_code: details.postalCode || null,
        latitude: value?.latitude ?? null,
        longitude: value?.longitude ?? null,
      };
      onChange(addr);
      setInput(sug.label);
      setOpen(false);
      setSuggestions([]);
      // Refresh session token after a successful pick (as recommended by Google)
      setSessionToken(newSessionToken());
    } catch {
      // Silent fail — keep manual input
    } finally {
      setLoading(false);
    }
  }

  // Keyboard handling
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || !suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % suggestions.length);
      scrollIntoView((highlight + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + suggestions.length) % suggestions.length);
      scrollIntoView((highlight - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlight >= 0) selectSuggestion(highlight);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  function scrollIntoView(idx: number) {
    const el = listRef.current?.querySelector<HTMLButtonElement>(
      `[data-idx="${idx}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }

  // Manual blur/close handling
  function onBlur() {
    // Only close if blur is outside both input and list
    setTimeout(() => {
      const active = document.activeElement;
      if (
        active !== inputRef.current &&
        !listRef.current?.contains(active as Node)
      ) {
        setOpen(false);
      }
    }, 0);
  }

  // Allow manual edits: if user types their own address, keep the `fullAddress`
  React.useEffect(() => {
    if (!input?.trim()) {
      onChange(null);
      return;
    }
    // If user is typing and hasn’t chosen a suggestion, update only fullAddress
    onChange({
      fullAddress: input,
      address_line1: value?.address_line1 ?? null,
      address_line2: value?.address_line2 ?? null,
      city: value?.city ?? null,
      state_region: value?.state_region ?? null,
      postal_code: value?.postal_code ?? null,
      latitude: value?.latitude ?? null,
      longitude: value?.longitude ?? null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  return (
    <div className={cn("relative", className)}>
      <label className="mb-1 block text-sm font-medium text-[#334155]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setOpen(Boolean(suggestions.length))}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          className={cn(
            "w-full rounded-xl border px-3 py-2 outline-none",
            "border-black/10 focus:ring-2 focus:ring-[#73981D] bg-white",
            "placeholder:text-[#94A3B8]"
          )}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="address-suggestions"
          aria-activedescendant={
            highlight >= 0 ? `address-suggestion-${highlight}` : undefined
          }
        />
        {loading && (
          <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B]">
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          </div>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div
          id="address-suggestions"
          ref={listRef}
          className={cn(
            "absolute z-[110] mt-1 max-h-64 w-full overflow-auto rounded-xl border border-black/10 bg-white shadow-xl"
          )}
          role="listbox"
        >
          {suggestions.map((s, i) => (
            <button
              key={s.id}
              data-idx={i}
              id={`address-suggestion-${i}`}
              role="option"
              aria-selected={i === highlight}
              type="button"
              onMouseEnter={() => setHighlight(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => selectSuggestion(i)}
              className={cn(
                "block w-full cursor-pointer px-3 py-2 text-left text-sm",
                i === highlight ? "bg-[#F1F5F9]" : "bg-white",
                "hover:bg-[#F1F5F9]"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <p className="mt-1 text-xs text-[#64748B]">{helpText}</p>

      {/* Optional secondary fields (street 2) */}
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs text-[#475569]">
            Apt / Unit (optional)
          </label>
          <input
            value={value?.address_line2 ?? ""}
            onChange={(e) =>
              onChange({
                fullAddress: input,
                address_line1: value?.address_line1 ?? null,
                address_line2: e.target.value || null,
                city: value?.city ?? null,
                state_region: value?.state_region ?? null,
                postal_code: value?.postal_code ?? null,
                latitude: value?.latitude ?? null,
                longitude: value?.longitude ?? null,
              })
            }
            className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#73981D]"
            placeholder="e.g., Apt 7B"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#475569]">City</label>
          <input
            value={value?.city ?? ""}
            onChange={(e) =>
              onChange({
                fullAddress: input,
                address_line1: value?.address_line1 ?? null,
                address_line2: value?.address_line2 ?? null,
                city: e.target.value || null,
                state_region: value?.state_region ?? null,
                postal_code: value?.postal_code ?? null,
                latitude: value?.latitude ?? null,
                longitude: value?.longitude ?? null,
              })
            }
            className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#73981D]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#475569]">State</label>
          <input
            value={value?.state_region ?? ""}
            onChange={(e) =>
              onChange({
                fullAddress: input,
                address_line1: value?.address_line1 ?? null,
                address_line2: value?.address_line2 ?? null,
                city: value?.city ?? null,
                state_region: e.target.value || null,
                postal_code: value?.postal_code ?? null,
                latitude: value?.latitude ?? null,
                longitude: value?.longitude ?? null,
              })
            }
            className="w-full rounded-xl border border-black/10 px-3 py-2 uppercase outline-none focus:ring-2 focus:ring-[#73981D]"
            maxLength={2}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#475569]">ZIP</label>
          <input
            inputMode="numeric"
            value={value?.postal_code ?? ""}
            onChange={(e) =>
              onChange({
                fullAddress: input,
                address_line1: value?.address_line1 ?? null,
                address_line2: value?.address_line2 ?? null,
                city: value?.city ?? null,
                state_region: value?.state_region ?? null,
                postal_code: e.target.value || null,
                latitude: value?.latitude ?? null,
                longitude: value?.longitude ?? null,
              })
            }
            className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#73981D]"
            maxLength={10}
          />
        </div>
      </div>
    </div>
  );
}
