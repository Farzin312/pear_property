"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/reusable/Button";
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
import clsx from "clsx";

export type ComboboxOption = { label: string; value: string };

export function Combobox({
  label,
  placeholder,
  value,
  onChange,
  options,
  allowCustom = false,
  disabled = false,
}: {
  label?: string;
  placeholder?: string;
  value: string | "";
  onChange: (v: string) => void;
  options: ComboboxOption[];
  allowCustom?: boolean;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");

  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? value ?? "";

  const useTyped = () => {
    onChange(input.trim());
    setOpen(false);
  };

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-[#0F172A]">
          {label}
        </label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={clsx(
              "flex w-full items-center justify-between rounded-xl border border-[#0F172A1A] bg-white px-3.5 py-2.5 text-left text-[15px] text-[#0F172A] outline-none focus:ring-2 focus:ring-[#73981D33]",
              disabled && "opacity-60 cursor-not-allowed"
            )}
          >
            <span className={selectedLabel ? "" : "text-[#0F172A]/45"}>
              {selectedLabel || placeholder || "Select"}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command shouldFilter={false}>
            <CommandInput
              value={input}
              onValueChange={(v) => setInput(v)}
              placeholder={placeholder || "Type to search…"}
            />
            <CommandEmpty>No results.</CommandEmpty>
            <CommandList>
              <CommandGroup>
                {options
                  .filter((o) =>
                    (input || "").length === 0
                      ? true
                      : o.label.toLowerCase().includes(input.toLowerCase())
                  )
                  .map((o) => (
                    <CommandItem
                      key={o.value}
                      value={o.value}
                      onSelect={() => {
                        onChange(o.value);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={clsx(
                          "mr-2 h-4 w-4",
                          value === o.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {o.label}
                    </CommandItem>
                  ))}
              </CommandGroup>
            </CommandList>

            {allowCustom && input.trim() && (
              <div className="border-t border-[#0F172A14] p-2">
                <Button variant="neutral" className="w-full" onClick={useTyped}>
                  Use “{input.trim()}”
                </Button>
              </div>
            )}
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
