"use client";

import * as React from "react";
import clsx from "clsx";
import { ChevronsUpDown, Check, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/reusable/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/reusable/command";
import { Button } from "@/components/reusable/Button";

function fmtUSD(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export type PriceComboProps = Readonly<{
  id: string;
  label?: string;
  value: number | ""; // empty clears
  onChange: (n: number | "") => void;
  // step list to build suggestions
  steps?: number[];
  placeholder?: string;
  disabled?: boolean;
  minWidthClass?: string; // allow wide fields
}>;

export default function PriceCombo({
  id,
  label,
  value,
  onChange,
  steps = buildPriceSteps(),
  placeholder = "Any",
  disabled,
  minWidthClass = "min-w-[11.5rem]", // LARGE so price is fully readable
}: PriceComboProps) {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");

  const currentLabel =
    value === "" ? "" : typeof value === "number" ? fmtUSD(value) : "";

  // Parse free-typed
  const commitTyped = () => {
    const digits = input.replace(/[^\d]/g, "");
    if (!digits) {
      onChange("");
      setOpen(false);
      return;
    }
    const n = Number(digits);
    onChange(Number.isFinite(n) ? n : "");
    setOpen(false);
  };

  return (
    <div className="w-full">
      {label && (
        <label
          className="mb-1 block text-sm font-medium text-[#0F172A]"
          htmlFor={id}
        >
          {label}
        </label>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            disabled={disabled}
            className={clsx(
              "flex w-full items-center justify-between rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] outline-none focus:ring-2 focus:ring-[#73981D33]",
              "min-h-[44px]",
              minWidthClass,
              disabled && "opacity-60 cursor-not-allowed"
            )}
            aria-label={label}
          >
            <span className={currentLabel ? "truncate" : "text-[#0F172A]/45"}>
              {currentLabel || placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
          </button>
        </PopoverTrigger>

        <PopoverContent
          className={clsx(
            "w-[var(--radix-popover-trigger-width)] p-0 overflow-hidden rounded-xl",
            "bg-white/95 supports-[backdrop-filter]:bg-white/85 backdrop-blur",
            "border border-[#0F172A14] shadow-xl"
          )}
          align="start"
        >
          <Command shouldFilter={false}>
            <CommandInput
              value={input}
              onValueChange={setInput}
              placeholder="Type an amount (e.g. 850000)"
            />
            <CommandEmpty>No results.</CommandEmpty>
            <CommandList>
              <CommandGroup>
                <CommandItem
                  value="__clear__"
                  onSelect={() => {
                    onChange("");
                    setInput("");
                    setOpen(false);
                  }}
                >
                  <X className="mr-2 h-4 w-4 opacity-70" />
                  Clear
                </CommandItem>

                {steps.map((n) => (
                  <CommandItem
                    key={n}
                    value={String(n)}
                    onSelect={() => {
                      onChange(n);
                      setOpen(false);
                    }}
                    className="data-[selected=true]:bg-[#F4FAE9] data-[selected=true]:text-[#0F172A]"
                  >
                    <Check
                      className={clsx(
                        "mr-2 h-4 w-4",
                        value === n ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {fmtUSD(n)}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>

            {input.trim() && (
              <div className="border-t border-[#0F172A14] p-2">
                <Button
                  variant="neutral"
                  className="w-full"
                  onClick={commitTyped}
                >
                  Use “{input.replace(/[^\d]/g, "")}”
                </Button>
              </div>
            )}
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

// Shared util
export function buildPriceSteps({
  min = 0,
  max = 5_000_000,
  step = 25_000,
}: { min?: number; max?: number; step?: number } = {}): number[] {
  const out: number[] = [];
  for (let v = min; v <= max; v += step) out.push(v);
  return out;
}
