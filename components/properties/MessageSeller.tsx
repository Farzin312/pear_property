"use client";

import { useTransition } from "react";
import { z } from "zod";
import { Button } from "@/components/reusable/Button";
import { startConversation } from "@/app/utils/message";

const schema = z.object({
  propertyId: z.string().uuid(),
  sellerUserId: z.string().uuid().nullable(),
  body: z.string().min(1).max(1000),
});

export function MessageSeller({
  propertyId,
  sellerUserId,
}: {
  propertyId: string;
  sellerUserId: string | null;
}) {
  const [pending, start] = useTransition();

  async function handle(formData: FormData) {
    const body = (formData.get("body") as string) ?? "";
    const parsed = schema.safeParse({ propertyId, sellerUserId, body });
    if (!parsed.success) return;
    await startConversation(parsed.data);
  }

  return (
    <form action={(fd) => start(() => handle(fd))} className="grid gap-2">
      <textarea
        name="body"
        placeholder="Write a message to the seller…"
        className="min-h-[72px] rounded-xl border border-[#0F172A1A] p-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]"
      />
      <Button
        type="submit"
        variant="primary"
        disabled={pending}
        className="w-full"
      >
        {pending ? "Sending…" : "Message owner"}
      </Button>
    </form>
  );
}
