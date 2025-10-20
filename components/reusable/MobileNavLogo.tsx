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
        src="/navlogo.png"
        alt="Pear Property logo"
        width={160}
        height={160}
        unoptimized
        className="rounded-md"
      />
    </Link>
  );
}
