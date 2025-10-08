// Server-friendly (no hooks)
export function initials(name: string) {
  const STOP = new Set(["&", "and", "of", "the", "for"]);
  const tokens = name
    .replace(/[^\p{L}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !STOP.has(w.toLowerCase()));
  const letters = tokens.slice(0, 2).map((w) => w[0]!.toUpperCase());
  if (letters.length === 2) return letters.join("");
  if (letters.length === 1)
    return letters[0] + tokens[0].slice(1, 2).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase();
}

export function AvatarOrInitials({
  name,
  src,
  className = "h-10 w-10",
}: {
  name: string;
  src: string | null;
  className?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={name}
        className={`${className} rounded-full object-cover ring-1 ring-[#0F172A14]`}
      />
    );
  }
  const init = initials(name);
  return (
    <div
      aria-label={name}
      className={`${className} inline-flex items-center justify-center rounded-full bg-[#F4FAE9] text-[#0F172A] ring-1 ring-[#0F172A14]`}
    >
      <span className="text-sm font-semibold">{init}</span>
    </div>
  );
}
