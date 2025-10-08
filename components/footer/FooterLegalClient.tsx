"use client";

import * as React from "react";
import Modal from "@/components/reusable/Modal";

export default function FooterLegalClient() {
  const [open, setOpen] = React.useState<false | "terms" | "privacy">(false);

  const title =
    open === "terms"
      ? "Terms of Service — coming soon!"
      : open === "privacy"
      ? "Privacy Policy — coming soon!"
      : "";

  return (
    <>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setOpen("terms")}
          className="hover:text-[var(--primary)] underline-offset-2"
          aria-label="Terms of Service (coming soon)"
        >
          Terms
        </button>
        <button
          type="button"
          onClick={() => setOpen("privacy")}
          className="hover:text-[var(--primary)] underline-offset-2"
          aria-label="Privacy Policy (coming soon)"
        >
          Privacy
        </button>
      </div>

      <Modal
        open={!!open}
        onOpenChange={(v) => !v && setOpen(false)}
        title={title}
        description="We’re finalizing the content. Thanks for your patience."
        layout="compact"
        action={{ label: "Close", onClick: () => setOpen(false) }}
        showDismiss={false}
        backdrop="none" // no dim/blur; portal centers it on the page
      >
        Check back shortly for the full document. If you need details now,
        please{" "}
        <a
          href="/contact"
          className="underline underline-offset-2 hover:text-[var(--ink)]"
        >
          contact us
        </a>
        .
      </Modal>
    </>
  );
}
