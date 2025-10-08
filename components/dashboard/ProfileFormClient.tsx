// components/dashboard/ProfileFormClient.tsx
"use client";

import { useState, useTransition } from "react";
import { ProfileUpdateSchema } from "@/lib/zod/profile";
import { updateProfile } from "@/app/dashboard/actions";
import { createClient } from "@/lib/supabase/client";
import Modal from "@/components/reusable/Modal";

type Initial = { display_name: string | null; avatar_url: string | null };

export default function ProfileFormClient({
  initial,
  userId,
}: {
  initial: Initial & { subscription?: unknown };
  userId: string;
}) {
  const [form, setForm] = useState({
    display_name: initial.display_name ?? "",
    avatar_url: initial.avatar_url ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [okOpen, setOkOpen] = useState(false);

  async function handleFile(file: File) {
    const supabase = createClient();
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${userId}/${Date.now()}.${ext}`;
    setUploading(true);
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (upErr) {
      const hint = upErr.message.includes("Bucket not found")
        ? "Storage bucket 'avatars' is missing. Create it and add RLS policies."
        : "";
      setError(`${upErr.message}${hint ? ` — ${hint}` : ""}`);
      setUploading(false);
      return;
    }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    setForm((f) => ({ ...f, avatar_url: pub.publicUrl }));
    setUploading(false);
  }

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          const parsed = ProfileUpdateSchema.safeParse(form);
          if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Invalid input.");
            return;
          }
          start(async () => {
            const res = await updateProfile(parsed.data);
            if (res?.error) setError(res.error);
            else setOkOpen(true);
          });
        }}
        className="space-y-4"
      >
        {/* ...unchanged inputs... */}
        <div>
          <label className="mb-1 block text-sm text-[#475569]">
            Display name
          </label>
          <input
            className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#73981D]"
            value={form.display_name}
            onChange={(e) =>
              setForm((f) => ({ ...f, display_name: e.target.value }))
            }
            placeholder="Your name"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className="mb-1 block text-sm text-[#475569]">Avatar</label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
                className="block w-full text-sm file:mr-3 file:rounded-lg file:border file:border-black/10 file:bg-white file:px-3 file:py-2 file:text-sm file:text-[#0F172A] hover:file:bg-black/5"
              />
              {uploading && (
                <span className="text-xs text-[#475569]">Uploading…</span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#475569]">PNG/JPG up to ~5MB.</p>
            {form.avatar_url && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={form.avatar_url}
                  alt="Avatar preview"
                  className="h-12 w-12 rounded-full border border-black/10 object-cover"
                />
                <input
                  className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#73981D]"
                  value={form.avatar_url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, avatar_url: e.target.value }))
                  }
                />
              </div>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-[#73981D] px-4 py-2 text-white hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[#73981D]"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
      </form>

      <Modal
        open={okOpen}
        onOpenChange={setOkOpen}
        title="Profile Updated"
        description="Your profile information has been saved."
        layout="compact"
        action={{
          label: "Close",
          onClick: () => setOkOpen(false),
          variant: "primary",
        }}
        showDismiss={false}
        backdrop="none"
      >
        Your updates are now live.
      </Modal>
    </>
  );
}
