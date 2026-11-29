"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  verified?: boolean;
  hasError?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  verified = false,
  hasError = false,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const updateDigit = (index: number, nextChar: string) => {
    const clean = nextChar.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    if (clean.length > 1) {
      const merged = clean.slice(0, length);
      onChange(merged);
      const focusIdx = Math.min(merged.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    onChange(next.join(""));
    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={length}
          value={digit}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${length}`}
          onChange={(e) => updateDigit(index, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[index] && index > 0) {
              inputsRef.current[index - 1]?.focus();
            } else if (e.key === "ArrowLeft" && index > 0) {
              e.preventDefault();
              inputsRef.current[index - 1]?.focus();
            } else if (e.key === "ArrowRight" && index < length - 1) {
              e.preventDefault();
              inputsRef.current[index + 1]?.focus();
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const pasted = e.clipboardData
              .getData("text")
              .replace(/\D/g, "")
              .slice(0, length);
            if (!pasted) return;
            onChange(pasted);
            const focusIdx = Math.min(pasted.length, length - 1);
            inputsRef.current[focusIdx]?.focus();
          }}
          className={cn(
            "h-12 w-full rounded-xl border text-center font-mono text-lg font-bold transition-all outline-none",
            "bg-slate-50/75 text-slate-950 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20",
            digit && !hasError && !verified && "border-emerald-200 bg-white",
            verified && "border-primary bg-emerald-50/50 text-emerald-900",
            hasError && "border-red-300 bg-red-50/40 focus:border-red-500 focus:ring-red-200",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        />
      ))}
    </div>
  );
}
