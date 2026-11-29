"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import * as z from "zod";

import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { OtpInput } from "@/components/auth/otp-input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function ForgotPasswordForm({
  onBackToSignIn,
  onStepChange,
}: {
  onBackToSignIn?: () => void;
  onStepChange?: (step: "request" | "verify", targetEmail?: string) => void;
}) {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [step, setStep] = useState<"request" | "verify">("request");
  const [targetEmail, setTargetEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().email(t("forgotPassword.invalidEmail")),
      }),
    [t],
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const requestMutation = useMutation({
    mutationFn: api.forgotPassword,
    onSuccess: (_res, variables) => {
      const normalized = variables.email.trim();
      setTargetEmail(normalized);
      setOtpCode("");
      setOtpError(null);
      setResendSeconds(60);
      setStep("verify");
      onStepChange?.("verify", normalized);
      toast.success(t("forgotPassword.successToast"));
    },
    onError: (err) => {
      const message =
        err instanceof ApiError ? err.message : t("forgotPassword.errorToast");
      toast.error(message);
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: () =>
      api.verifyResetCode({
        email: targetEmail,
        code: otpCode,
      }),
    onSuccess: (res) => {
      toast.success(t("forgotPassword.codeVerifiedToast"));
      router.push(`/reset-password?token=${encodeURIComponent(res.reset_token)}`);
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError
          ? err.message
          : t("forgotPassword.invalidCodeToast");
      setOtpError(msg);
      toast.error(msg);
    },
  });

  const renderBackControl = () =>
    onBackToSignIn ? (
      <button
        type="button"
        onClick={onBackToSignIn}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-primary hover:border-primary/40 transition-all cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("forgotPassword.backToSignIn")}
      </button>
    ) : (
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-primary hover:border-primary/40 transition-all"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("forgotPassword.backToSignIn")}
      </Link>
    );

  if (step === "verify") {
    return (
      <div className="space-y-5">
        <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800">
          {targetEmail}
        </div>

        <div className="space-y-2.5">
          <label className="block text-sm font-medium text-slate-900">
            {t("forgotPassword.otpLabel")}
          </label>
          <OtpInput
            value={otpCode}
            onChange={(val) => {
              setOtpCode(val);
              if (otpError) setOtpError(null);
            }}
            hasError={Boolean(otpError)}
            disabled={verifyCodeMutation.isPending}
          />
          {otpError && (
            <p className="text-xs font-medium text-red-600">{otpError}</p>
          )}
          <p className="text-xs text-slate-500">
            {t("forgotPassword.magicLinkHelper")}
          </p>
        </div>

        <Button
          type="button"
          disabled={otpCode.length !== 6 || verifyCodeMutation.isPending}
          onClick={() => verifyCodeMutation.mutate()}
          className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          {verifyCodeMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("forgotPassword.verifyingCode")}
            </>
          ) : (
            t("forgotPassword.verifyCodeCta")
          )}
        </Button>

        <div className="flex items-center justify-center gap-3 text-xs">
          <button
            type="button"
            disabled={resendSeconds > 0 || requestMutation.isPending}
            onClick={() => requestMutation.mutate({ email: targetEmail })}
            className="font-medium text-slate-600 hover:text-primary disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
          >
            {resendSeconds > 0
              ? `${t("forgotPassword.resendCountdown")} ${resendSeconds}s`
              : t("forgotPassword.resendCode")}
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={() => {
              setStep("request");
              onStepChange?.("request");
            }}
            className="font-semibold text-primary hover:underline cursor-pointer"
          >
            {t("forgotPassword.useDifferentEmail")}
          </button>
        </div>

        <div className="pt-1 text-center">{renderBackControl()}</div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => requestMutation.mutate(values))}
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("forgotPassword.emailLabel")}</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-600" />
                    <Input
                      placeholder={t("forgotPassword.emailPlaceholder")}
                      autoComplete="email"
                      className="h-11 rounded-xl pl-10 bg-slate-50/75 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-primary focus-visible:ring-primary/20"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            disabled={requestMutation.isPending}
            className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            {requestMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("forgotPassword.submitting")}
              </>
            ) : (
              t("forgotPassword.submit")
            )}
          </Button>
        </form>
      </Form>

      <div className="pt-1 text-center">{renderBackControl()}</div>
    </div>
  );
}
