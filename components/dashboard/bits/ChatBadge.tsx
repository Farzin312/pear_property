import { MessageSquare } from "lucide-react";

export default function ChatBadge({ count }: { count: number }) {
  const base =
    "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs";
  if (count <= 0)
    return (
      <div className={`${base} bg-white/60 text-slate-600`}>
        <MessageSquare className="h-3.5 w-3.5" aria-hidden />
        No chats yet
      </div>
    );
  return (
    <div
      className={`${base} border-[#D97913]/30 bg-[#D97913]/10 text-[#7a3c00]`}
    >
      <MessageSquare className="h-3.5 w-3.5" aria-hidden />
      {count} {count === 1 ? "chat" : "chats"}
    </div>
  );
}
