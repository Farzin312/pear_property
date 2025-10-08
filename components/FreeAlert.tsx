"use client";

import * as React from "react";
import { Button } from "@/components/reusable/Button";
import { Label } from "@/components/reusable/Label";
import { Input } from "@/components/reusable/Input";
import { Mail } from "lucide-react";
import Modal from "@/components/reusable/Modal";

type FreeAlertProps = {
  /** Anything that should open the modal (usually a Button) */
  trigger: React.ReactElement<{
    type?: string;
    onClick?: React.MouseEventHandler;
  }>;
};

/**
 * FreeAlert — centered, scroll-sticky modal (no blur/grey),
 * then shows the *exact* "Coming Soon!" notification used in the footer.
 *
 * Notes:
 * - Uses the shared <Modal /> you used in FooterSubscribeClient, with backdrop="none"
 * - The modal is fixed-centered and remains centered while scrolling
 * - After submit, we show the identical "Coming Soon!" modal as the footer
 */
export default function FreeAlert({ trigger }: FreeAlertProps) {
  const [openForm, setOpenForm] = React.useState(false);
  const [openComingSoon, setOpenComingSoon] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  // Reset form state when the form modal closes
  React.useEffect(() => {
    if (!openForm) {
      const t = setTimeout(() => {
        setEmail("");
        setSubmitting(false);
      }, 120);
      return () => clearTimeout(t);
    }
  }, [openForm]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;

    setSubmitting(true);
    try {
      // Placeholder for future wiring:
      // await fetch("/api/alerts", { method: "POST", headers: { "content-type":"application/json" }, body: JSON.stringify({ email }) });
      await new Promise((r) => setTimeout(r, 500));
      // Close the form modal and open the "Coming Soon!" notice (same as footer)
      setOpenForm(false);
      setOpenComingSoon(true);
    } finally {
      setSubmitting(false);
    }
  }

  // Ensure trigger never submits a surrounding form by default
  const triggerWithHandlers = React.cloneElement(trigger, {
    type: trigger.props?.type ?? "button",
    onClick: (e: React.MouseEvent) => {
      if (typeof trigger.props?.onClick === "function") {
        trigger.props.onClick(e);
      }
      if (!e.defaultPrevented) setOpenForm(true);
    },
  } as React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>);

  return (
    <>
      {triggerWithHandlers}

      {/* 1) Email capture modal (centered; no blur/grey; remains centered on scroll) */}
      <Modal
        open={openForm}
        onOpenChange={setOpenForm}
        title="Get free NYC listing alerts"
        description="Quick email updates. Unsubscribe anytime."
        layout="compact"
        action={undefined}
        showDismiss={true}
        backdrop="none" // ⬅️ no page darkening/blur
      >
        <form onSubmit={onSubmit} className="mt-2 space-y-3">
          <div>
            <Label htmlFor="free-alert-email" className="text-[#0F172A]">
              Email address
            </Label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F172A]/35"
                aria-hidden
              />
              <Input
                id="free-alert-email"
                type="email"
                required
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 rounded-xl border-[#0F172A1A] pl-10 focus-visible:border-[#73981D] focus-visible:ring-0"
                aria-describedby="free-alert-help"
                autoFocus
              />
            </div>
            <p
              id="free-alert-help"
              className="mt-1 text-[12px] text-[#0F172A]/55"
            >
              We’ll only email you when there’s something worth seeing.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] text-[#0F172A]/55">
              No spam. Only relevant updates.
            </p>
            <Button
              type="submit"
              variant="accent"
              size="lg"
              disabled={submitting}
              className="min-w-36 w-full sm:w-auto"
              aria-label="Subscribe to free listing alerts"
            >
              {submitting ? "Subscribing..." : "Subscribe"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2) Identical “Coming Soon!” notice used in footer */}
      <Modal
        open={openComingSoon}
        onOpenChange={setOpenComingSoon}
        title="Coming Soon!"
        description="Email updates are almost ready."
        layout="compact"
        action={{
          label: "Close",
          onClick: () => setOpenComingSoon(false),
          variant: "primary",
        }}
        showDismiss={false}
        backdrop="none" // ⬅️ match footer: no page darkening/blur
      >
        Thanks for your excitement! We’re putting the final touches on
        newsletters. In the meantime, you can{" "}
        <a
          href="/contact"
          className="underline underline-offset-2 hover:text-[var(--ink)]"
        >
          contact us
        </a>{" "}
        for early access.
      </Modal>
    </>
  );
}
