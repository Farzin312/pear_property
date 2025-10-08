"use client";

import * as React from "react";
import Modal from "@/components/reusable/Modal";

export default function NewsLetterCard() {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOpen(true);
  }

  return (
    <section
      aria-label="Pear Property Newsletter"
      className="overflow-hidden rounded-2xl border border-black/10 bg-gradient-to-b from-white to-[#73981D0D] shadow-sm"
    >
      <div className="px-6 py-7 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
          Weekly Market Brief
        </h2>
        <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-6 text-[#475569]">
          Stay informed with timely listings, neighborhood insights, and price
          movements curated to your interests.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto mt-5 grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]"
        >
          <label htmlFor="nl-email" className="sr-only">
            Email address
          </label>
          <input
            id="nl-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94a3b8] outline-none focus:ring-2 focus:ring-[#73981D]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white outline-none ring-offset-2 hover:brightness-95 focus:ring-2 focus:ring-[#73981D]"
            aria-label="Subscribe to the Weekly Market Brief"
          >
            Subscribe
          </button>
        </form>

        <p className="mx-auto mt-3 max-w-[56ch] text-[11px] text-[#64748b]">
          We send one concise update each week. You can unsubscribe at any time.
        </p>
      </div>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Coming Soon"
        description="Email updates are almost ready."
        layout="compact"
        action={{
          label: "Close",
          onClick: () => setOpen(false),
          variant: "primary",
        }}
        showDismiss={false}
        backdrop="none"
      >
        Thanks for your interest. We are preparing the newsletter experience. If
        you would like early access, please{" "}
        <a className="underline underline-offset-2" href="/contact">
          contact us
        </a>
        .
      </Modal>
    </section>
  );
}
