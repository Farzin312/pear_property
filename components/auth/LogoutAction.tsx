// components/auth/LogoutAction.tsx
"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/properties/Spinner";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/reusable/Button";

type LegacyVariant = "primary" | "dark" | "link"; // incoming API from caller
type Size = "sm" | "md" | "lg";

/** Map legacy variant names to our reusable Button variants/classes. */
function getButtonPropsFromLegacyVariant(variant: LegacyVariant): {
  variant: "primary" | "accent" | "neutral";
  extraClass?: string;
} {
  switch (variant) {
    case "primary":
      return { variant: "primary" };
    case "dark":
      return { variant: "neutral" };
    case "link":
      // Use neutral button but override to look like a text link
      return {
        variant: "neutral",
        extraClass:
          "bg-transparent hover:bg-transparent text-slate-700 hover:text-[#73981D] shadow-none px-0 rounded-none",
      };
    default:
      return { variant: "neutral" };
  }
}

export default function LogoutAction({
  redirectTo = "/",
  label = "Logout",
  variant = "dark",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  redirectTo?: string;
  label?: string;
  variant?: LegacyVariant;
  size?: Size;
  fullWidth?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const supabase = createSupabaseClient();

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "working" | "done">("idle");

  const onClick = useCallback(async () => {
    setOpen(true);
    setPhase("working");
    await supabase.auth.signOut();

    // Whether success or error, we still show a short confirmation moment,
    // then navigate away so the header re-renders without a session.
    setPhase("done");
    setTimeout(() => {
      router.replace(redirectTo);
      router.refresh();
    }, 900);
  }, [redirectTo, router, supabase]);

  const mapped = getButtonPropsFromLegacyVariant(variant);

  return (
    <>
      <Button
        onClick={onClick}
        variant={mapped.variant}
        size={size}
        className={[
          fullWidth ? "w-full" : "",
          mapped.extraClass ?? "",
          className,
        ].join(" ")}
        isLoading={phase === "working"}
        aria-label="Log out"
      >
        {label}
      </Button>

      <Modal
        open={open}
        onOpenChange={(next) => {
          // Prevent closing while working to preserve anticipation.
          if (phase === "working") return;
          setOpen(next);
        }}
        kind="notice"
        tone={phase === "done" ? "success" : "info"}
        title={
          phase === "done" ? "You have been logged out" : "Signing you out…"
        }
        description={
          phase === "done"
            ? "Thanks for visiting Property Pear. See you again soon!"
            : "We’re safely ending your session."
        }
        loading={phase === "working"}
      >
        {phase === "working" ? (
          <div className="mt-3 flex items-center justify-center">
            <Spinner size={32} />
          </div>
        ) : null}
      </Modal>
    </>
  );
}
