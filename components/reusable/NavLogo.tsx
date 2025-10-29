import Image from "next/image";
import Link from "next/link";

export default function NavLogo() {
  return (
    <Link
      href="/"
      aria-label="Pear Property — Home"
      className="group inline-flex items-center"
    >
      <Image
        src="/icon-512.png"
        alt="Pear Property logo"
        width={55}
        height={50}
        unoptimized
        className="rounded-md"
      />
    </Link>
  );
}
