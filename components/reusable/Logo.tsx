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
        src="/icon-512.png"
        alt="Pear Property logo"
        width={70}
        height={70}
        unoptimized
        className="rounded-md"
      />
    </Link>
  );
}
