"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuthStepperProps {
  steps: string[];
  currentStep: number;
}

export function AuthStepper({ steps, currentStep }: AuthStepperProps) {
  return (
    <div
      className="flex items-center justify-center gap-1.5 sm:gap-2"
      role="navigation"
      aria-label="Signup steps"
    >
      {steps.map((label, idx) => {
        const stepNumber = idx + 1;
        const isDone = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;

        return (
          <div key={label} className="flex items-center gap-1.5 sm:gap-2">
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-[11px] font-semibold transition-all border",
                isActive &&
                  "bg-primary text-primary-foreground border-primary shadow-xs shadow-primary/25",
                isDone &&
                  "bg-emerald-50 text-emerald-700 border-emerald-200",
                !isActive &&
                  !isDone &&
                  "bg-slate-50 text-slate-500 border-slate-200",
              )}
              aria-current={isActive ? "step" : undefined}
            >
              {isDone ? (
                <Check className="h-3 w-3 shrink-0" />
              ) : (
                <span>{stepNumber}</span>
              )}
              <span>{label}</span>
            </div>

            {idx < steps.length - 1 && (
              <span
                className={cn(
                  "h-0.5 w-4 sm:w-6 rounded-full transition-colors",
                  isDone ? "bg-primary" : "bg-slate-200",
                )}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
