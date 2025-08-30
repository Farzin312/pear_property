import * as React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Visual style */
  variant?: "primary" | "accent" | "neutral";
  /** Size scale */
  size?: "sm" | "md" | "lg";
  /** Show a spinner + aria-busy */
  isLoading?: boolean;
  /** Extra classes (optional) */
  className?: string;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    // Brand palette defaults (can be overridden via parent CSS variables if needed)
    const variantClasses =
      variant === "primary"
        ? "bg-[#73981D] text-white hover:bg-[#648618] focus-visible:ring-[rgba(115,152,29,0.35)]"
        : variant === "accent"
        ? "bg-[#D97913] text-white hover:bg-[#BF6B11] focus-visible:ring-[rgba(217,121,19,0.35)]"
        : "bg-[#0F172A] text-white hover:bg-[#0c1221] focus-visible:ring-[rgba(15,23,42,0.35)]";

    const sizeClasses =
      size === "sm"
        ? "h-9 px-3 text-sm rounded-[8px]"
        : size === "lg"
        ? "h-11 px-5 text-base rounded-[12px]"
        : "h-10 px-4 text-sm rounded-[8px]";

    const base =
      "inline-flex items-center justify-center font-medium transition" +
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-white " +
      "disabled:opacity-60 disabled:cursor-not-allowed";

    const classes = [base, variantClasses, sizeClasses, className].join(" ");

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        {...props}
      >
        {isLoading && (
          <svg
            className="mr-2 h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              d="M4 12a8 8 0 018-8"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
