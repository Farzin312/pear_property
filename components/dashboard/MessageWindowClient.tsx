// components/dashboard/MessageWindowClient.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient as createSupabase } from "@/lib/supabase/client";
import { sendMessage } from "@/app/dashboard/actions";
import type { MessageRow } from "@/app/types/db";

type Props = {
  conversationId: string;
  selfUserId: string;
};

export default function MessageWindowClient({
  conversationId,
  selfUserId,
}: Props) {
  const supabase = createSupabase();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Initial fetch + realtime subscription
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const { data } = await supabase
        .from("messages")
        .select(
          "message_id, conversation_id, sender_user_id, body_text, sent_at"
        )
        .eq("conversation_id", conversationId)
        .order("sent_at", { ascending: true })
        .limit(200);

      if (!cancelled && Array.isArray(data)) {
        setMessages(data as MessageRow[]);
        // Scroll to bottom after initial load
        scrollToBottom();
      }
    }

    bootstrap();

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const row = payload.new as MessageRow;
          setMessages((prev) => [...prev, row]);
          scrollToBottomSmooth();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  function scrollToBottom() {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }
  function scrollToBottomSmooth() {
    const el = scrollerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }

  async function onSend() {
    const body = input.trim();
    if (!body) return;
    setSending(true);
    const res = await sendMessage(conversationId, body);
    setSending(false);
    if ("error" in res && res.error) return; // optionally show toast
    setInput("");
    // Optimistic scroll handled by realtime insert
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void onSend();
    }
  }

  const isMine = (m: MessageRow) => m.sender_user_id === selfUserId;

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-full bg-slate-100" />
          <div>
            <div className="text-sm font-medium text-[#0F172A]">
              Conversation
            </div>
            <div className="text-xs text-[#475569]">
              You and the other party
            </div>
          </div>
        </div>
        <div className="text-xs text-[#475569]">
          Auto-deletes after 90 days unless saved
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollerRef} className="flex-1 overflow-auto p-4">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="space-y-3">
            {messages.map((m) => (
              <li
                key={m.message_id}
                className={`flex ${
                  isMine(m) ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                    isMine(m)
                      ? "bg-[#73981D] text-white"
                      : "bg-slate-100 text-[#0F172A]"
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {m.body_text}
                  </div>
                  <div
                    className={`mt-1 text-[10px] ${
                      isMine(m) ? "text-white/80" : "text-[#475569]"
                    }`}
                  >
                    {new Date(m.sent_at).toLocaleString()}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-black/10 p-3">
        <div className="flex items-end gap-2 rounded-xl border border-black/10 bg-white p-2 shadow-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Write a message…"
            className="min-h-[44px] max-h-40 flex-1 resize-y rounded-md px-3 py-2 text-sm outline-none placeholder:text-slate-400"
          />
          <button
            onClick={onSend}
            disabled={sending || input.trim().length === 0}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0F172A] px-4 text-sm font-medium text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Send message"
          >
            {sending ? "Sending…" : "Send"}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-[#475569]">
          Press Enter to send • Shift+Enter for a new line
        </p>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-[40vh] flex-col items-center justify-center gap-3">
      <div className="size-16 rounded-2xl bg-slate-100" />
      <div className="text-sm font-medium text-[#0F172A]">No messages yet</div>
      <p className="max-w-xs text-center text-xs text-[#475569]">
        Start the conversation from a listing page, or wait for a buyer/seller
        to reach out.
      </p>
    </div>
  );
}
