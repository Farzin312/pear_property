"use client";

type Props = {
  label?: string;
  className?: string;
};

export default function TypingDots({
  label = "Assistant is typing",
  className = "",
}: Props) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`inline-flex items-center gap-1 ${className}`}
    >
      <span className="sr-only">{label}</span>
      <span
        className="h-1.5 w-1.5 rounded-full bg-gray-500 animate-bounce"
        style={{ animationDelay: "-0.2s" }}
      />
      <span className="h-1.5 w-1.5 rounded-full bg-gray-500 animate-bounce" />
      <span
        className="h-1.5 w-1.5 rounded-full bg-gray-500 animate-bounce"
        style={{ animationDelay: "0.2s" }}
      />
    </span>
  );
}
