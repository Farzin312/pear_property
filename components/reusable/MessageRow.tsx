"use client";
import Image from "next/image";
import clsx from "clsx";

type Props = {
  role: "user" | "assistant";
  text: string;
  userAvatarUrl?: string | null; // optional
  botAvatarUrl?: string; // optional
};

export default function MessageRow({
  role,
  text,
  userAvatarUrl,
  botAvatarUrl = "/images/bot.jpg",
}: Props) {
  const isBot = role === "assistant";
  const avatar = isBot
    ? botAvatarUrl
    : userAvatarUrl || "/images/user-placeholder.png";

  return (
    <div
      className={clsx(
        "mb-3 flex items-start",
        isBot ? "justify-start" : "justify-end"
      )}
    >
      {/* Left avatar for bot */}
      {isBot && (
        <div className="mr-2 mt-0.5 h-7 w-7 overflow-hidden rounded-full border border-slate-200">
          <Image src={avatar} alt="AI" width={28} height={28} />
        </div>
      )}

      {/* Bubble */}
      <div
        className={clsx(
          "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm",
          isBot
            ? "border border-slate-200 bg-slate-50 text-slate-900"
            : "bg-emerald-600 text-white"
        )}
      >
        {text}
      </div>

      {/* Right avatar for user */}
      {!isBot && (
        <div className="ml-2 mt-0.5 h-7 w-7 overflow-hidden rounded-full border border-slate-200 bg-gray-600">
          <Image src={avatar} alt="You" width={28} height={28} />
        </div>
      )}
    </div>
  );
}
