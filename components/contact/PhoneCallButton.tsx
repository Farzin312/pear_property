// components/contact/PhoneCallButton.tsx
"use client";
import * as React from "react";
import Link from "next/link";

type PhoneCallButtonProps = React.PropsWithChildren<{ href: string }>;

const PhoneCallButton: React.FC<PhoneCallButtonProps> = ({
  href,
  children,
}) => {
  return (
    <Link href={href} rel="nofollow" className="contents">
      {children}
    </Link>
  );
};

export default PhoneCallButton;
