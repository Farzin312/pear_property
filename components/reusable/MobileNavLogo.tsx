import Image from "next/image";
import Link from "next/link";

export default function MobileNavLogo() {
  return (
    <Link
      href="/"
      aria-label="Pear Property — Home"
      className="group inline-flex items-center"
    >
      <Image
        src="/icon-512.png"
        alt="Property Pear logo"
        width={70}
        height={65}
        unoptimized
        className="rounded-md"
      />
    </Link>
  );
}
