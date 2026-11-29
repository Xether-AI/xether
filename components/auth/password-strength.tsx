"use client";

import { Check, Circle } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function evaluatePasswordStrength(password: string) {
  const hasMinLength = password.length >= 8;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const score = [hasMinLength, hasMixedCase, hasNumber, hasSpecial].filter(
    Boolean,
  ).length;

  return {
    score,
    hasMinLength,
    hasMixedCase,
    hasNumber,
    hasSpecial,
  };
}

export function PasswordStrength({
  password,
  showChecklist = false,
}: {
  password: string;
  showChecklist?: boolean;
}) {
  const t = useTranslations("Auth.passwordStrength");
  const stats = evaluatePasswordStrength(password);

  const levelKey =
    stats.score <= 1
      ? "weak"
      : stats.score === 2
        ? "fair"
        : stats.score === 3
          ? "good"
          : "strong";

  const activeBarColor =
    stats.score <= 1
      ? "bg-red-500"
      : stats.score === 2
        ? "bg-amber-500"
        : "bg-primary";

  const textColor =
    stats.score <= 1
      ? "text-red-600"
      : stats.score === 2
        ? "text-amber-600"
        : "text-emerald-600";

  const rules = [
    { ok: stats.hasMinLength, label: t("ruleLength") },
    { ok: stats.hasMixedCase, label: t("ruleMixedCase") },
    { ok: stats.hasNumber, label: t("ruleNumber") },
    { ok: stats.hasSpecial, label: t("ruleSymbol") },
  ];

  return (
    <div className="space-y-2 pt-0.5">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              password.length > 0 && stats.score >= segment
                ? activeBarColor
                : "bg-slate-200",
            )}
          />
        ))}
      </div>

      {password.length > 0 && (
        <p className={cn("text-xs font-medium", textColor)}>
          {t("label")}: {t(levelKey)}
        </p>
      )}

      {showChecklist && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-0.5">
          {rules.map((rule) => (
            <div
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 text-[11px]",
                rule.ok ? "text-emerald-600 font-medium" : "text-slate-500",
              )}
            >
              {rule.ok ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Circle className="h-3 w-3 shrink-0 text-slate-300" />
              )}
              <span>{rule.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
