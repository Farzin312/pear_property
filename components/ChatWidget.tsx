"use client";

import { useState, useEffect, useRef } from "react";
import { embedText } from "../app/utils/embed";
import Image from "next/image";
import TypingDots from "../components/reusable/TypingDots";
import MessageRow from "../components/reusable/MessageRow";
import { createClient } from "@supabase/supabase-js";

declare global {
  interface Window {
    Chatbot?: { open?: () => void };
  }
}

type Doc = { id: string; text: string; embedding: number[] };

interface HNSWType {
  bulkInsert(keys: string[], values: number[][]): Promise<void>;
  query(
    query: number[],
    k: number
  ): Promise<{ keys: string[]; distances: number[] }>;
}
type HNSWConstructor = new (opts: {
  distanceFunction: "cosine" | "euclidean" | "angular";
  M?: number;
  efConstruction?: number;
}) => HNSWType;

type Message = { role: "user" | "assistant"; text: string };
const GREETING = "Hi! How can I help you today?";

/** === Limits (only additions) === */
const MAX_TURNS = 7; // keep last 12 messages total (user+assistant)
const MAX_PAYLOAD_CHARS = 8000; // hard cap for JSON payload size
const MAX_CONTEXT_DOCS = 3; // send at most 3 context chunks
const MAX_CONTEXT_LEN = 400; // each chunk truncated to 400 chars

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const [userAvatarUrl, setUserAvatarUrl] = useState<string | null>(null);

  const memoRef = useRef<{
    index: HNSWType;
    docsMap: Map<string, string>;
  } | null>(null);

  /* 0) Allow external open (ChatOpenButton / other scripts) */
  useEffect(() => {
    const onOpen = () => setOpen(true);

    // Event-based open (what ChatOpenButton dispatches)
    window.addEventListener("open-chatbot", onOpen as EventListener);

    // Imperative API (so anything can call window.Chatbot.open())
    window.Chatbot = { ...(window.Chatbot ?? {}), open: onOpen };

    return () => {
      window.removeEventListener("open-chatbot", onOpen as EventListener);
      if (window.Chatbot) delete window.Chatbot.open;
    };
  }, []);

  /* 1) Load embeddings index (non-blocking) */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/embeddings.json");
        if (!res.ok) return;
        const data: Doc[] = await res.json();

        const mod = await import("mememo");
        const HNSW = mod.HNSW as unknown as HNSWConstructor;

        const keys = data.map((d) => d.id);
        const values = data.map((d) => d.embedding);
        const docsMap = new Map<string, string>(
          data.map((d) => [d.id, d.text])
        );
        const index = new HNSW({ distanceFunction: "cosine" });
        if (keys.length) await index.bulkInsert(keys, values);
        memoRef.current = { index, docsMap };
      } catch {
        /* silent – proceed without index */
      }
    })();
  }, []);

  /* 2) Greeting when opened */
  useEffect(() => {
    if (open && !greeted && msgs.length === 0) {
      setMsgs([{ role: "assistant", text: GREETING }]);
      setGreeted(true);
    }
  }, [open, greeted, msgs.length]);

  /* 3) Fetch signed-in user's avatar_url from Supabase (optional) */
  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    if (!supabaseUrl || !anonKey) return;

    const supabase = createClient(supabaseUrl, anonKey);

    (async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from("profiles")
          .select("avatar_url")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!error && data?.avatar_url) setUserAvatarUrl(data.avatar_url);
      } catch {
        /* silent – use placeholder */
      }
    })();
  }, []);

  const resetConversation = () => {
    setMsgs([{ role: "assistant", text: GREETING }]);
    setGreeted(true);
    setLoading(false);
  };

  /* 4) Robust send: show user msg immediately; tolerate non-JSON server responses */
  const send = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: "user", text: input };
    setMsgs((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      let contextChunks: string[] = [];
      const ready = !!memoRef.current && memoRef.current.docsMap.size > 0;
      if (ready) {
        try {
          const qEmb = await embedText(userMsg.text);
          const k = Math.min(5, memoRef.current!.docsMap.size);
          const { keys } = await memoRef.current!.index.query(qEmb, k);
          contextChunks = keys
            .map((id) => memoRef.current!.docsMap.get(id))
            .filter((t): t is string => !!t)
            .slice(0, MAX_CONTEXT_DOCS) // limit docs
            .map((t) =>
              t.length > MAX_CONTEXT_LEN ? t.slice(0, MAX_CONTEXT_LEN) : t
            ); // truncate
        } catch {
          /* silent – proceed without context */
        }
      }

      // === Limit history & payload ===
      let history = [...msgs, userMsg].slice(-MAX_TURNS);
      let payload = { messages: history, contextChunks };
      let raw = JSON.stringify(payload);

      while (raw.length > MAX_PAYLOAD_CHARS && history.length > 1) {
        history = history.slice(1);
        payload = { messages: history, contextChunks };
        raw = JSON.stringify(payload);
      }

      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: raw,
      });

      const ct = resp.headers.get("content-type") || "";
      if (!resp.ok || !ct.includes("application/json")) {
        await resp.text().catch(() => undefined);
        setMsgs((m) => [
          ...m,
          {
            role: "assistant",
            text: "Sorry—our chat endpoint returned an HTML response. Please check your /app/api/chat route.",
          },
        ]);
        return;
      }

      const data = (await resp.json()) as { reply?: string; error?: string };
      setMsgs((m) => [
        ...m,
        {
          role: "assistant",
          text: data.reply ?? data.error ?? "Sorry, something went wrong.",
        },
      ]);
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "assistant", text: "Sorry, something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={[
        "fixed bottom-4 right-4 z-[2147483647]",
        open ? "w-[90vw] max-w-sm h-[70vh] sm:w-96 sm:h-[32rem]" : "w-12 h-12",
      ].join(" ")}
    >
      {open ? (
        <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <header className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-emerald-700 to-emerald-600 px-2.5 py-2 text-white">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2 w-2 rounded-full bg-green-500"
                aria-hidden
              />
              <h2 className="text-sm font-semibold tracking-wide">
                Chat with AI Support
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={resetConversation}
                className="rounded-md p-1.5 text-lg leading-none hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/40 disabled:opacity-60"
                disabled={loading}
                aria-label="Refresh chat"
                title="Refresh"
              >
                ↻
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-lg leading-none hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/40"
                aria-label="Close chat"
                title="Close"
              >
                ✕
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3">
            {msgs.map((m, i) => (
              <MessageRow
                key={i}
                role={m.role}
                text={m.text}
                userAvatarUrl={userAvatarUrl}
              />
            ))}
            {loading && (
              <div className="mb-3 flex items-start">
                <div className="mr-2 mt-0.5 h-7 w-7 flex-shrink-0 overflow-hidden rounded-full border border-slate-200">
                  <Image
                    src="/images/bot.jpg"
                    alt="AI"
                    width={50}
                    height={50}
                    className="h-full w-full object-cover"
                    unoptimized
                  />
                </div>
                <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900">
                  <TypingDots />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-200 bg-white/90 p-2">
            <div className="flex items-center gap-2">
              <input
                className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="How can I help you?"
                disabled={loading}
              />
              <button
                onClick={send}
                className="shrink-0 rounded-full bg-amber-500 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-300 disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={loading}
                aria-label="Send"
                title="Send"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4FAE9] text-white shadow-xl transition hover:bg-[#f1ffd6] focus:outline-none focus:ring-2 focus:ring-emerald-300 animate-pulse-scale"
          aria-label="Open Chat"
        >
          <Image
            src="/images/bot.jpg"
            alt="AI"
            width={50}
            height={50}
            className="rounded-full border border-slate-200"
            priority
            unoptimized
          />
        </button>
      )}
    </div>
  );
}
