"use client";
import { useEffect, useRef, useState } from "react";

export default function ChipAutocomplete({
  label,
  placeholder,
  values,
  onAdd,
  onRemove,
  className = "",
  suggestUrl = "/api/amenities", // GET ?q=
}: {
  label: string;
  placeholder: string;
  values: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
  className?: string;
  suggestUrl?: string;
}) {
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const acRef = useRef<HTMLDivElement | null>(null);

  // fetch with debounce
  useEffect(() => {
    const q = draft.trim();
    if (!q) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`${suggestUrl}?q=${encodeURIComponent(q)}`, {
          cache: "no-store",
        });
        const data: string[] = res.ok ? await res.json() : [];
        // remove already-selected
        setSuggestions(data.filter((d) => !values.includes(d)));
        setOpen(true);
      } catch {
        setSuggestions([]);
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(id);
  }, [draft, suggestUrl, values]);

  // close on outside click
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!acRef.current) return;
      if (!acRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const add = (v: string) => {
    const t = v.trim();
    if (!t) return;
    onAdd(t);
    setDraft("");
    setOpen(false);
  };

  return (
    <div className={className} ref={acRef}>
      <label className="mb-1 block text-sm text-[#475569]">{label}</label>
      <div className="rounded-xl border border-black/10 p-2">
        <div className="flex flex-wrap gap-2">
          {values.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/5 px-2 py-1 text-xs text-[#0F172A]"
            >
              {v}
              <button
                type="button"
                onClick={() => onRemove(v)}
                className="ml-1 rounded-full px-1 text-[#475569] hover:bg-black/10"
                aria-label={`Remove ${v}`}
              >
                ×
              </button>
            </span>
          ))}
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(draft);
              }
            }}
            placeholder={placeholder}
            className="min-w-[180px] flex-1 rounded-lg px-2 py-1 text-sm outline-none placeholder:text-[#94a3b8]"
            onFocus={() => draft.trim() && setOpen(true)}
          />
        </div>
      </div>

      {open && (suggestions.length > 0 || loading) && (
        <div className="z-10 mt-1 max-h-56 overflow-auto rounded-xl border border-black/10 bg-white shadow-lg">
          {loading ? (
            <div className="px-3 py-2 text-sm text-[#475569]">Searching…</div>
          ) : (
            suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5"
                onClick={() => add(s)}
              >
                {s}
              </button>
            ))
          )}
          {!loading && suggestions.length === 0 && (
            <div className="px-3 py-2 text-sm text-[#475569]">
              No matches. Press Enter to add.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
