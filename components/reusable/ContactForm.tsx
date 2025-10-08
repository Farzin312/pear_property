"use client";

import * as React from "react";
import { useState, useId } from "react";
import { Button } from "@/components/reusable/Button";
import Modal from "@/components/reusable/Modal";
import {
  Mail,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Copy as CopyIcon,
} from "lucide-react";
import clsx from "clsx";
import CopyToClipboard from "@/components/reusable/CopyToClipboard";

type Props = {
  toEmail: string;
  successMessage?: string;
  className?: string;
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
  const [wipOpen, setWipOpen] = useState(false);
  const [copied, setCopied] = useState(false);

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
      to: toEmail,
    };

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
      if (!postUrl) throw new Error("Contact endpoint not configured.");
      const res = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 503) {
        const body = await res.json().catch(() => ({}));
        if (
          body?.code === "SMTP_NOT_CONFIGURED" ||
          body?.code === "MAILER_NOT_AVAILABLE"
        ) {
          setStatus("idle");
          setWipOpen(true);
          return;
        }
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || `Request failed: ${res.status}`);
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
    <>
      <form
        onSubmit={onSubmit}
        className={clsx("space-y-2", className)}
        noValidate
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
            rows={5}
            placeholder="Tell us your goals and timeline…"
            className="mt-1 rounded-2xl border border-black/10 bg-white px-3 py-2 outline-none ring-pear-500/30 placeholder:text-black/40 focus:ring-2"
          />
        </div>

        {status === "error" && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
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
                Send
              </>
            )}
          </Button>
        </div>
      </form>

      <Modal
        open={wipOpen}
        onOpenChange={setWipOpen}
        title="Email sending is nearly ready"
        description="If the site can’t send yet, copy our address and email us directly."
        layout="compact"
        action={{
          label: copied ? "Copied!" : `Copy ${toEmail}`,
          variant: "primary",
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(toEmail);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            } catch {
              /* noop */
            }
          },
        }}
        showDismiss
        dismissLabel="Close"
      >
        <CopyToClipboard
          value={toEmail}
          label={`Copy ${toEmail}`}
          className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2"
        >
          {(copied) => (
            <>
              <CopyIcon className="h-4 w-4 text-[#73981D]" />
              <span className="text-sm">{toEmail}</span>
              <span className="ml-auto text-xs text-black/50">
                {copied ? "Copied!" : "Tap to copy"}
              </span>
            </>
          )}
        </CopyToClipboard>
      </Modal>
    </>
  );
}
