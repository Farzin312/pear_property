"use client";

import { PropsWithChildren } from "react";

/** Allow optional globals without TS errors */
declare global {
  interface Window {
    $crisp?: { push: (args: unknown[]) => void };
    Intercom?: (cmd: string, ...args: unknown[]) => void;
    Chatbot?: { open?: () => void };
  }
}

type Props = PropsWithChildren<{
  /** Optional: override handler if you already have one */
  onOpen?: () => void;
}>;

export default function ChatOpenButton({ children, onOpen }: Props) {
  function openChat() {
    if (onOpen) return onOpen();

    try {
      // Try a few common providers; ignore if not present
      if (typeof window.$crisp?.push === "function") {
        window.$crisp.push(["do", "chat:open"]);
      }
      if (typeof window.Intercom === "function") {
        window.Intercom("show");
      }
      if (typeof window.Chatbot?.open === "function") {
        window.Chatbot.open();
      }
    } catch {
      /* ignore */
    }

    // Always broadcast a generic event your widget can listen for
    window.dispatchEvent(new CustomEvent("open-chatbot"));
  }

  return (
    <span
      onClick={openChat}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openChat()}
    >
      {children}
    </span>
  );
}
