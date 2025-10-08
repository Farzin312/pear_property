import Link from "next/link";

export type NavItem = { label: string; href: string };

export default function DesktopPrimaryNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul className="flex items-center gap-6">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-[15px] font-semibold text-slate-700 transition hover:text-[#73981D]"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
