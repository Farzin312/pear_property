import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link
      href="/"
      aria-label="Pear Property — Home"
      className="group inline-flex items-center"
    >
      <Image
        src="/images/bot.jpg"
        alt="Pear Property logo"
        width={45}
        height={45}
        unoptimized
        className="rounded-md"
      />
      <span className="text-xl relative top-[4px] font-semibold tracking-tight text-slate-900 group-hover:opacity-95">
        <span className="text-[#D97913]">Property</span>{" "}
        <span className="text-[#73981D]">Pear</span>
      </span>
    </Link>
  );
}
