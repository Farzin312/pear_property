"use client";

import * as React from "react";
import clsx from "clsx";

type Option = { label: string; value: string | number };

export type ComboInputProps = {
  id: string;
  name: string;
  label?: string;
  placeholder?: string;
  value: string | number | "";
  onChange: (v: string) => void;
  options: Option[];
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  type?: "text" | "number";
  disabled?: boolean;
  className?: string;
  ariaDescription?: string;
};

export default function ComboInput({
  id,
  name,
  label,
  placeholder,
  value,
  onChange,
  options,
  inputMode,
  type = "text",
  disabled,
  className,
  ariaDescription,
}: ComboInputProps) {
  const datalistId = `${id}-list`;

  return (
    <div className={clsx(className)}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1 block text-sm font-medium text-[#0F172A]"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        name={name}
        list={datalistId}
        type={type}
        value={value}
        inputMode={inputMode}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={clsx(
          "w-full rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#0F172A]/45 outline-none focus:ring-2 focus:ring-[#73981D33]",
          // hide number spinners (both webkit & firefox)
          type === "number" &&
            "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          disabled && "opacity-60 cursor-not-allowed"
        )}
        aria-describedby={ariaDescription}
      />
      <datalist id={datalistId}>
        {options.map((opt) => (
          <option key={`${datalistId}-${opt.value}`} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </datalist>
    </div>
  );
}
