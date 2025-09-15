// components/reusable/ContactForm.tsx
"use client";

import * as React from "react";
import { useState, useId } from "react";
import { Button } from "@/components/reusable/Button";
import { Mail, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import clsx from "clsx";

type Props = {
  toEmail: string;
  successMessage?: string;
  className?: string;
  /** If you want to POST to your API route later, set this. Otherwise it mails out. */
  postUrl?: string;
};

export default function ContactForm({
  toEmail,
  successMessage = "Message sent!",
  className,
  postUrl,
}: Props) {
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [error, setError] = useState<string | null>(null);

  // Accessible ids
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const topicId = useId();
  const messageId = useId();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("sending");

    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      topic: String(form.get("topic") || ""),
      message: String(form.get("message") || ""),
    };

    // Basic client-side validation
    if (
      !payload.name.trim() ||
      !payload.email.trim() ||
      !payload.message.trim()
    ) {
      setStatus("error");
      setError("Please fill out your name, email, and message.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(payload.email)) {
      setStatus("error");
      setError("Please provide a valid email address.");
      return;
    }

    try {
      if (postUrl) {
        // Future API integration: POST to /api/contact (recommended)
        const res = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      } else {
        // Mailto fallback: opens the user's email client prefilled
        const mailto = new URL(`mailto:${toEmail}`);
        const subject = `[Contact] ${payload.topic || "New Inquiry"} — ${
          payload.name
        }`;
        const body =
          `Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone}\nTopic: ${payload.topic}\n\n` +
          `${payload.message}`;
        mailto.searchParams.set("subject", subject);
        mailto.searchParams.set("body", body);
        window.location.href = mailto.toString();
      }

      setStatus("success");
      (e.target as HTMLFormElement).reset();
    } catch (err: unknown) {
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className={clsx("space-y-4", className)}
      noValidate
      aria-describedby={error ? "contact-error" : undefined}
    >
      {/* Two-column on desktop */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col">
          <label htmlFor={nameId} className="text-sm font-medium">
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Jane Doe"
            className="mt-1 rounded-xl border border-black/10 bg-white px-3 py-2 outline-none ring-pear-500/30 placeholder:text-black/40 focus:ring-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor={emailId} className="text-sm font-medium">
            Email <span className="text-red-600">*</span>
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="jane@example.com"
            className="mt-1 rounded-xl border border-black/10 bg-white px-3 py-2 outline-none ring-pear-500/30 placeholder:text-black/40 focus:ring-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor={phoneId} className="text-sm font-medium">
            Phone
          </label>
          <input
            id={phoneId}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(555) 123-4567"
            className="mt-1 rounded-xl border border-black/10 bg-white px-3 py-2 outline-none ring-pear-500/30 placeholder:text-black/40 focus:ring-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor={topicId} className="text-sm font-medium">
            Topic
          </label>
          <select
            id={topicId}
            name="topic"
            className="mt-1 rounded-xl border border-black/10 bg-white px-3 py-2 outline-none ring-pear-500/30 focus:ring-2"
            defaultValue=""
          >
            <option value="" disabled>
              Select a topic
            </option>
            <option>Buying</option>
            <option>Selling</option>
            <option>Partnership</option>
            <option>Press</option>
            <option>Other</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col">
        <label htmlFor={messageId} className="text-sm font-medium">
          Your message <span className="text-red-600">*</span>
        </label>
        <textarea
          id={messageId}
          name="message"
          required
          rows={6}
          placeholder="Tell us about your goals, timeline, and any must-haves…"
          className="mt-1 rounded-2xl border border-black/10 bg-white px-3 py-2 outline-none ring-pear-500/30 placeholder:text-black/40 focus:ring-2"
        />
      </div>

      {/* Status */}
      {status === "error" && (
        <div
          id="contact-error"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <AlertTriangle className="size-4" />
          <span>{error}</span>
        </div>
      )}
      {status === "success" && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <CheckCircle2 className="size-4" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-black/60">
          Fields marked <span className="text-red-600">*</span> are required.
        </p>
        <Button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2"
        >
          {status === "sending" ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Mail className="size-4" />
              Send message
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
