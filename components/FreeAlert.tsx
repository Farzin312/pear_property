"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/reusable/Dialog";
import { Label } from "@/components/reusable/Label";
import { Input } from "@/components/reusable/Input";
import { Button } from "@/components/reusable/Button";
import { CheckCircle2, Mail } from "lucide-react";

type FreeAlertProps = {
  /** Anything that should open the modal (usually a Button) */
  trigger: React.ReactElement<{
    type?: string;
    onClick?: React.MouseEventHandler;
  }>;
};

export default function FreeAlert({ trigger }: FreeAlertProps) {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  // Reset state when modal closes
  React.useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setEmail("");
        setDone(false);
        setSubmitting(false);
      }, 150);
    }
  }, [open]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);

    try {
      // TODO: wire up your API route
      // await fetch("/api/alerts", { method: "POST", headers: {"content-type":"application/json"}, body: JSON.stringify({ email }) });
      await new Promise((r) => setTimeout(r, 600));
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  // Compose any existing onClick from the passed trigger and ensure it's not a form-submit button
  const triggerWithHandlers = React.cloneElement(trigger, {
    type: trigger.props?.type ?? "button",
    onClick: (e: React.MouseEvent) => {
      if (typeof trigger.props?.onClick === "function")
        trigger.props.onClick(e);
      if (!e.defaultPrevented) setOpen(true);
    },
  } as React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {
          triggerWithHandlers as React.ReactElement<{
            onClick?: React.MouseEventHandler<Element>;
          }>
        }
      </DialogTrigger>

      {/* Mobile-first sizing: tight on phones, 520px cap on larger screens */}
      <DialogContent className="w-[min(94vw,520px)] rounded-2xl border border-[#0F172A1A] bg-white/95 p-0 shadow-2xl backdrop-blur-sm">
        <DialogHeader className="px-5 pt-5 sm:px-6 sm:pt-6">
          <DialogTitle className="text-lg sm:text-xl text-[#0F172A]">
            Get free NYC listing alerts
          </DialogTitle>
          <DialogDescription className="text-[12px] sm:text-[13px] text-[#0F172A]/65">
            Quick email updates. Unsubscribe anytime.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="px-5 pb-5 sm:px-6 sm:pb-6">
          {!done ? (
            <>
              <div className="mt-4 space-y-2">
                <Label htmlFor="email" className="text-[#0F172A]">
                  Email address
                </Label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0F172A]/35"
                    aria-hidden
                  />
                  <Input
                    id="email"
                    type="email"
                    required
                    autoFocus
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="pl-10 h-11 rounded-xl border-[#0F172A1A] focus-visible:ring-0 focus-visible:border-[#73981D]"
                    aria-describedby="email-help"
                  />
                </div>
                <p id="email-help" className="text-[12px] text-[#0F172A]/55">
                  We’ll only email you when there’s something worth seeing.
                </p>
              </div>

              {/* Mobile responsive actions: stack on small screens, align on larger */}
              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] text-[#0F172A]/55">
                  No spam. Only relevant updates.
                </p>
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  disabled={submitting}
                  className="w-full sm:w-auto min-w-36"
                  aria-label="Subscribe to free listing alerts"
                >
                  {submitting ? "Subscribing..." : "Subscribe"}
                </Button>
              </div>
            </>
          ) : (
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#F3F8E7] p-4">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 text-[#73981D]"
                aria-hidden
              />
              <div>
                <p className="text-sm font-medium text-[#0F172A]">
                  You’re on the list!
                </p>
                <p className="text-[12px] text-[#0F172A]/65">
                  We’ll notify you when new opportunities match.
                </p>
              </div>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
