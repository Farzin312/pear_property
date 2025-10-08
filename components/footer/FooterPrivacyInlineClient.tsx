"use client";

import * as React from "react";
import Modal from "@/components/reusable/Modal";

export default function FooterPrivacyInlineClient() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="underline underline-offset-2 hover:text-[var(--primary)]"
        aria-label="Privacy Policy (coming soon)"
      >
        Privacy Policy
      </button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Privacy Policy — coming soon!"
        description="We’re finalizing the content. Thanks for your patience."
        layout="compact"
        action={{ label: "Okay", onClick: () => setOpen(false) }}
        showDismiss={false}
        backdrop="none"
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
