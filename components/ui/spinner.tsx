import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  xs: "h-3 w-3",
  sm: "h-4 w-4",
  md: "h-5 w-5",
} as const;

export interface SpinnerProps {
  size?: keyof typeof SIZE_CLASSES;
  /** Decorative spinners omit an accessible status wrapper when paired with visible text. */
  decorative?: boolean;
  label?: string;
  className?: string;
}

export function Spinner({
  size = "sm",
  decorative = true,
  label = "Loading",
  className,
}: SpinnerProps) {
  const icon = (
    <Loader2
      aria-hidden="true"
      className={cn(
        "animate-spin motion-reduce:animate-[spin_4s_linear_infinite] shrink-0",
        SIZE_CLASSES[size],
        className,
      )}
    />
  );

  if (decorative) {
    return icon;
  }

  return (
    <span role="status" className="inline-flex items-center">
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  );
}
