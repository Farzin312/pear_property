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
        src="/logo.jpg"
        alt="Pear Property logo"
        width={165}
        height={165}
        unoptimized
        className="rounded-md"
      />
    </Link>
  );
}
