"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import * as z from "zod";

import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const inputClassName =
  "h-11 rounded-xl pl-10 bg-slate-50/75 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-primary focus-visible:ring-primary/20";

type ResetViewState = "validating" | "ready" | "success" | "expired";

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("Auth");
  const [viewState, setViewState] = useState<ResetViewState>(
    token ? "validating" : "expired",
  );
  const [emailMasked, setEmailMasked] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      setViewState("expired");
      return;
    }

    let cancelled = false;
    setViewState("validating");

    api
      .validateResetToken(token)
      .then((res) => {
        if (cancelled) return;
        if (res.valid) {
          setEmailMasked(res.email_masked ?? null);
          setViewState("ready");
        } else {
          setViewState("expired");
        }
      })
      .catch(() => {
        if (!cancelled) setViewState("expired");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const schema = useMemo(
    () =>
      z
        .object({
          newPassword: z.string().min(8, t("resetPassword.passwordMin")),
          confirmPassword: z.string().min(8, t("resetPassword.passwordMin")),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          path: ["confirmPassword"],
          message: t("resetPassword.passwordsMismatch"),
        }),
    [t],
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const passwordValue = form.watch("newPassword");

  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof schema>) =>
      api.resetPassword({
        token,
        new_password: values.newPassword,
      }),
    onSuccess: () => {
      toast.success(t("resetPassword.successToast"));
      setViewState("success");
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 400) {
        toast.error(err.message);
        setViewState("expired");
        return;
      }
      toast.error(
        err instanceof ApiError ? err.message : t("resetPassword.errorToast"),
      );
    },
  });

  if (viewState === "validating") {
    return (
      <div className="space-y-4">
        <Skeleton className="h-11 w-11 rounded-xl" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-5 w-64 rounded-full" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    );
  }

  if (viewState === "success") {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 mb-1">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            {t("resetPassword.successTitle")}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t("resetPassword.successSubtitle")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-emerald-700">
          ✓ {t("resetPassword.tokenConsumedNote")}
        </div>

        <Button
          asChild
          className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          <Link href="/login" className="inline-flex items-center justify-center gap-2">
            <span>{t("resetPassword.signInCta")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  if (viewState === "expired") {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 mb-1">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            {t("resetPassword.expiredTitle")}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t("resetPassword.expiredSubtitle")}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-xs font-medium text-amber-800">
          {t("resetPassword.expiredAlert")}
        </div>

        <Button
          asChild
          className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          <Link href="/login?mode=forgot">{t("resetPassword.requestNewCta")}</Link>
        </Button>

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-primary hover:border-primary/40 transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t("forgotPassword.backToSignIn")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 mb-1">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
          {t("resetPassword.title")}
        </h1>
        {emailMasked ? (
          <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {t("resetPassword.resettingFor")} {emailMasked}
          </div>
        ) : (
          <p className="text-sm text-slate-600">{t("resetPassword.subtitle")}</p>
        )}
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("resetPassword.newPasswordLabel")}</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      autoComplete="new-password"
                      className={`${inputClassName} pr-10`}
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? t("signup.hidePassword")
                          : t("signup.showPassword")
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
                <PasswordStrength password={passwordValue} showChecklist />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("resetPassword.confirmPasswordLabel")}</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      autoComplete="new-password"
                      className={inputClassName}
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
            disabled={mutation.isPending}
            className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            {mutation.isPending ? (
              <>
                <Spinner size="sm" />
                {t("resetPassword.submitting")}
              </>
            ) : (
              t("resetPassword.submit")
            )}
          </Button>
        </form>
      </Form>

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-primary hover:border-primary/40 transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("forgotPassword.backToSignIn")}
        </Link>
      </div>
    </div>
  );
}
