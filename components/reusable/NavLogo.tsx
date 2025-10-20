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
        src="/navlogo.png"
        alt="Pear Property logo"
        width={100}
        height={100}
        unoptimized
        className="rounded-md"
      />
    </Link>
  );
}
