"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  Building2,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  Phone,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import * as z from "zod";

import { api, safeAppRedirect } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { AuthStepper } from "@/components/auth/auth-stepper";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { OtpInput } from "@/components/auth/otp-input";
import { PasswordStrength } from "@/components/auth/password-strength";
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

const inputClassName =
  "h-10 rounded-xl pl-9 bg-slate-50/75 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-primary focus-visible:ring-primary/20";

type SignupStage = 1 | 2 | 3;

export function SignupForm({
  redirectTo,
  initialError,
}: {
  redirectTo?: string;
  initialError?: string;
}) {
  const t = useTranslations("Auth");
  const [stage, setStage] = useState<SignupStage>(1);
  const [showPassword, setShowPassword] = useState(false);

  // Synced backend state across multi-stage registration
  const [verificationId, setVerificationId] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [completionToken, setCompletionToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Live username availability check state
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    reason?: string | null;
  }>({ checking: false, available: null, reason: null });

  useEffect(() => {
    if (initialError) toast.error(initialError);
  }, [initialError]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const stage1Schema = useMemo(
    () =>
      z
        .object({
          email: z.string().email(t("signup.invalidEmail")),
          password: z.string().min(8, t("signup.passwordMin")),
          confirmPassword: z.string().min(8, t("signup.passwordMin")),
        })
        .refine((value) => value.password === value.confirmPassword, {
          path: ["confirmPassword"],
          message: t("signup.passwordsMismatch"),
        }),
    [t],
  );

  const stage3Schema = useMemo(
    () =>
      z.object({
        fullName: z.string().min(1, t("signup.nameRequired")),
        username: z.string().min(3, t("signup.usernameMin")),
        organizationName: z.string().max(255).optional(),
        phoneNumber: z.string().max(20).optional(),
      }),
    [t],
  );

  const stage1Form = useForm<z.infer<typeof stage1Schema>>({
    resolver: zodResolver(stage1Schema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const stage3Form = useForm<z.infer<typeof stage3Schema>>({
    resolver: zodResolver(stage3Schema),
    defaultValues: {
      fullName: "",
      username: "",
      organizationName: "",
      phoneNumber: "",
    },
  });

  const watchedPassword = stage1Form.watch("password");
  const watchedUsername = stage3Form.watch("username");

  useEffect(() => {
    const cleaned = watchedUsername.trim();
    if (cleaned.length < 3) {
      setUsernameStatus({ checking: false, available: null, reason: null });
      return;
    }

    let cancelled = false;
    setUsernameStatus({ checking: true, available: null, reason: null });

    const timeout = window.setTimeout(() => {
      api
        .checkUsername(cleaned)
        .then((res) => {
          if (cancelled) return;
          setUsernameStatus({
            checking: false,
            available: res.available,
            reason: res.reason ?? null,
          });
        })
        .catch(() => {
          if (!cancelled) {
            setUsernameStatus({ checking: false, available: null, reason: null });
          }
        });
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [watchedUsername]);

  const startMutation = useMutation({
    mutationFn: (values: z.infer<typeof stage1Schema>) =>
      api.registerStart({
        email: values.email.trim(),
        password: values.password,
      }),
    onSuccess: (res) => {
      setVerificationId(res.verification_id);
      setRegisteredEmail(res.email);
      setOtpCode("");
      setOtpError(null);
      setResendSeconds(res.resend_after);
      toast.success(t("signup.codeSentToast"));
      setStage(2);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : t("signup.errorToast"),
      );
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => api.registerResend({ verification_id: verificationId }),
    onSuccess: (res) => {
      setResendSeconds(res.resend_after);
      setOtpError(null);
      toast.success(t("signup.codeResentToast"));
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : t("signup.errorToast"),
      );
    },
  });

  const verifyMutation = useMutation({
    mutationFn: () =>
      api.registerVerify({
        verification_id: verificationId,
        code: otpCode,
      }),
    onSuccess: (res) => {
      setCompletionToken(res.completion_token);
      setRegisteredEmail(res.email);
      setOtpError(null);
      toast.success(t("signup.emailVerifiedToast"));
      setStage(3);
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : t("signup.invalidCodeToast");
      setOtpError(msg);
      toast.error(msg);
    },
  });

  const completeMutation = useMutation({
    mutationFn: (values: z.infer<typeof stage3Schema>) =>
      api.registerComplete({
        completion_token: completionToken,
        full_name: values.fullName.trim(),
        username: values.username.trim(),
        organization_name: values.organizationName?.trim() || undefined,
        phone_number: values.phoneNumber?.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success(t("signup.successToast"));
      const fallback =
        process.env.NEXT_PUBLIC_FRONTEND_APP_URL || "http://localhost:3001";
      window.location.assign(safeAppRedirect(redirectTo, fallback));
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : t("signup.errorToast"),
      );
    },
  });

  const stepLabels = [
    t("signup.steps.account"),
    t("signup.steps.verify"),
    t("signup.steps.workspace"),
  ];

  return (
    <div className="space-y-5">
      <AuthStepper steps={stepLabels} currentStep={stage} />

      <AnimatePresence mode="wait">
        {stage === 1 && (
          <motion.div
            key="signup-stage-1"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="space-y-1 text-center">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {t("signup.title")}
              </h1>
              <p className="text-sm text-slate-600">{t("signup.stage1Subtitle")}</p>
            </div>

            <OAuthButtons />

            <Form {...stage1Form}>
              <form
                onSubmit={stage1Form.handleSubmit((values) =>
                  startMutation.mutate(values),
                )}
                className="space-y-3.5"
              >
                <FormField
                  control={stage1Form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("signup.workEmailLabel")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-600" />
                          <Input
                            placeholder={t("signup.workEmailPlaceholder")}
                            autoComplete="email"
                            className={inputClassName}
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={stage1Form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("signup.passwordLabel")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••••••"
                            autoComplete="new-password"
                            className={`${inputClassName} pr-9`}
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
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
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
                      <PasswordStrength password={watchedPassword} />
                    </FormItem>
                  )}
                />

                <FormField
                  control={stage1Form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("signup.confirmPasswordLabel")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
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
                  disabled={startMutation.isPending}
                  className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 mt-1"
                >
                  {startMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("signup.sendingCode")}
                    </>
                  ) : (
                    <>
                      <span>{t("signup.continueToVerify")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                <p className="text-center text-[11px] text-slate-500">
                  {t("signup.syncsWithBackendHint")}
                </p>
              </form>
            </Form>
          </motion.div>
        )}

        {stage === 2 && (
          <motion.div
            key="signup-stage-2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <div className="space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 mb-1">
                <MailCheck className="h-5 w-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {t("signup.verifyTitle")}
              </h1>
              <p className="text-sm text-slate-600">
                {t("signup.verifySubtitle")}
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800">
                <span>{registeredEmail}</span>
                <button
                  type="button"
                  onClick={() => setStage(1)}
                  className="text-primary hover:underline font-semibold cursor-pointer"
                >
                  {t("signup.editEmail")}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-sm font-medium text-slate-900">
                {t("signup.otpLabel")}
              </label>
              <OtpInput
                value={otpCode}
                onChange={(val) => {
                  setOtpCode(val);
                  if (otpError) setOtpError(null);
                }}
                hasError={Boolean(otpError)}
                disabled={verifyMutation.isPending}
              />
              {otpError && (
                <p className="text-xs font-medium text-red-600">{otpError}</p>
              )}
            </div>

            <Button
              type="button"
              disabled={otpCode.length !== 6 || verifyMutation.isPending}
              onClick={() => verifyMutation.mutate()}
              className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
            >
              {verifyMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("signup.verifying")}
                </>
              ) : (
                <>
                  <span>{t("signup.verifyAndContinue")}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-3 text-xs">
              <button
                type="button"
                disabled={resendSeconds > 0 || resendMutation.isPending}
                onClick={() => resendMutation.mutate()}
                className="font-medium text-primary hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
              >
                {resendSeconds > 0
                  ? `${t("signup.resendCountdown")} ${resendSeconds}s`
                  : t("signup.resendCode")}
              </button>
              <span className="text-slate-300">•</span>
              <Link href="/contact" className="text-slate-600 hover:text-primary">
                {t("signup.needHelp")}
              </Link>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setStage(1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-primary hover:border-primary/40 transition-all cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("signup.backToStep1")}
              </button>
            </div>
          </motion.div>
        )}

        {stage === 3 && (
          <motion.div
            key="signup-stage-3"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                <span>
                  {t("signup.verifiedBadge")} {registeredEmail}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {t("signup.workspaceTitle")}
              </h1>
              <p className="text-sm text-slate-600">
                {t("signup.workspaceSubtitle")}
              </p>
            </div>

            <Form {...stage3Form}>
              <form
                onSubmit={stage3Form.handleSubmit((values) =>
                  completeMutation.mutate(values),
                )}
                className="space-y-3.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <FormField
                    control={stage3Form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("signup.fullNameLabel")}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                            <Input
                              placeholder={t("signup.fullNamePlaceholder")}
                              autoComplete="name"
                              className={inputClassName}
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={stage3Form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between gap-2">
                          <FormLabel>{t("signup.usernameLabel")}</FormLabel>
                          {usernameStatus.checking && (
                            <span className="text-[11px] text-slate-400">
                              {t("signup.checkingUsername")}
                            </span>
                          )}
                          {!usernameStatus.checking &&
                            usernameStatus.available === true && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                                <Check className="h-3 w-3" />
                                {t("signup.usernameAvailable")}
                              </span>
                            )}
                          {!usernameStatus.checking &&
                            usernameStatus.available === false && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600">
                                <X className="h-3 w-3" />
                                {t("signup.usernameUnavailable")}
                              </span>
                            )}
                        </div>
                        <FormControl>
                          <div className="relative">
                            <AtSign className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-violet-600" />
                            <Input
                              placeholder={t("signup.usernamePlaceholder")}
                              autoComplete="username"
                              className={inputClassName}
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={stage3Form.control}
                  name="organizationName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("signup.workspaceNameLabel")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Building2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-600" />
                          <Input
                            placeholder={t("signup.workspaceNamePlaceholder")}
                            className={inputClassName}
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={stage3Form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("signup.phoneLabel")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-600" />
                          <Input
                            placeholder={t("signup.phonePlaceholder")}
                            autoComplete="tel"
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
                  disabled={
                    completeMutation.isPending ||
                    usernameStatus.available === false
                  }
                  className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 mt-1"
                >
                  {completeMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("signup.submitting")}
                    </>
                  ) : (
                    t("signup.createWorkspaceSubmit")
                  )}
                </Button>
              </form>
            </Form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
