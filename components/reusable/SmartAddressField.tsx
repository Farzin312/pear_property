"use client";

import * as React from "react";

type StructuredAddress = {
  fullAddress: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  latitude: number | null; // optional for later geo-coding if you add it
  longitude: number | null;
};

type Suggestion = { id: string; placeId: string; label: string };

function useDebounced<T>(value: T, delay = 250) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function SmartAddressField({
  label = "Property address",
  placeholder = "Start typing an address…",
  value,
  onChange,
  required,
}: {
  label?: string;
  placeholder?: string;
  value: StructuredAddress | null;
  onChange: (addr: StructuredAddress | null) => void;
  required?: boolean;
}) {
  const [input, setInput] = React.useState(value?.fullAddress ?? "");
  const debounced = useDebounced(input);
  const [open, setOpen] = React.useState(false);
  const [list, setList] = React.useState<Suggestion[]>([]);
  const [loading, setLoading] = React.useState(false);
  const sessionTokenRef = React.useRef<string>(
    Math.random().toString(36).slice(2)
  );

  // fetch suggestions
  React.useEffect(() => {
    let active = true;
    const q = debounced.trim();
    if (q.length < 3) {
      setList([]);
      return;
    }
    setLoading(true);
    fetch(
      `/api/google/places/autocomplete?input=${encodeURIComponent(
        q
      )}&session_token=${sessionTokenRef.current}`
    )
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Suggestion[]) => {
        if (!active) return;
        setList(data);
        setOpen(true);
      })
      .catch(() => {
        if (!active) return;
        setList([]);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debounced]);

  async function choose(s: Suggestion) {
    setOpen(false);
    setInput(s.label);

    const res = await fetch(
      `/api/google/places/details?place_id=${encodeURIComponent(
        s.placeId
      )}&session_token=${sessionTokenRef.current}`
    );
    if (!res.ok) return;
    const d = await res.json();
    const full = s.label;

    const addr: StructuredAddress = {
      fullAddress: full,
      address_line1: d.streetAddress || null,
      address_line2: null,
      city: d.city || null,
      state_region: d.state || null,
      postal_code: d.postalCode || null,
      latitude: null,
      longitude: null,
    };
    onChange(addr);
  }

  return (
    <div className="relative">
      <label className="mb-1 block text-sm text-[#475569]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <input
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          onChange({
            fullAddress: e.target.value,
            address_line1: null,
            address_line2: null,
            city: null,
            state_region: null,
            postal_code: null,
            latitude: null,
            longitude: null,
          });
        }}
        onFocus={() => list.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)} // allow item click
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
      />
      {open && list.length > 0 && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl">
          <ul className="max-h-64 overflow-auto">
            {list.map((s) => (
              <li
                key={s.id}
                className="cursor-pointer px-3 py-2 text-sm text-[#0F172A] hover:bg-black/5"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(s)}
              >
                {s.label}
              </li>
            ))}
          </ul>
        </div>
      )}
      {loading && (
        <p className="mt-1 text-xs text-[#64748B]">Fetching suggestions…</p>
      )}
      <p className="mt-1 text-xs text-[#64748B]">
        Tip: pick a Google suggestion for a perfect, mappable address.
      </p>
    </div>
  );
}
