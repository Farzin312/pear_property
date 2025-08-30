import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset Password | Pear Property",
  description:
    "Enter your email and we’ll send a secure link to reset your password.",
  alternates: { canonical: "/auth/forgot-password" },
  openGraph: {
    title: "Reset Password | Pear Property",
    description: "Receive a secure password reset link via email.",
    url: "/auth/forgot-password",
    type: "website",
  },
};

export default function Page() {
  return (
    <main
      className="flex min-h-svh w-full items-center justify-center p-6 md:p-10"
      style={
        {
          "--primary": "#73981D",
          "--accent": "#D97913",
        } as React.CSSProperties
      }
    >
      <div className="w-full max-w-sm">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
