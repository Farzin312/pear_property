"use client";

import * as React from "react";
import Modal from "@/components/reusable/Modal";

export default function FooterSubscribeClient() {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <form
        onSubmit={onSubmit}
        className="mt-4 flex w-full flex-col items-stretch gap-2 sm:flex-row"
        noValidate
      >
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="info@propertypear.com"
          className="w-full rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
          aria-describedby="newsletter-helper"
        />
        <button
          type="submit"
          className="rounded-[8px] bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95 sm:shrink-0"
          aria-label="Subscribe to newsletter (coming soon)"
        >
          Subscribe
        </button>
      </form>

      <p id="newsletter-helper" className="sr-only">
        Subscriptions are coming soon.
      </p>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Coming Soon!"
        description="Email updates are almost ready."
        layout="compact"
        action={{
          label: "Close",
          onClick: () => setOpen(false),
          variant: "primary",
        }}
        showDismiss={false}
        backdrop="none" // ⬅️ no page darkening/blur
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
