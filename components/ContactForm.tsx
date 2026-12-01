"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Mail,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import * as z from "zod";

import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { analytics } from "@/lib/analytics";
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
import { Textarea } from "@/components/ui/textarea";

const ICON_INPUT_CLASS =
  "h-11 rounded-xl pl-9 bg-slate-50/75 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-primary focus-visible:ring-primary/20";

export function ContactForm() {
  const t = useTranslations("Contact");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, t("form.nameError")),
        email: z.string().trim().email(t("form.emailError")),
        company: z.string().trim().optional(),
        message: z.string().trim().min(10, t("form.messageError")),
      }),
    [t],
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: api.submitContactForm,
    onSuccess: () => {
      toast.success(t("form.successToast"));
      setFeedback({ type: "success", message: t("form.successBanner") });
      analytics.trackFormSubmit("contact_form", "success");
      form.reset();
    },
    onError: (err) => {
      analytics.trackFormSubmit("contact_form", "error");
      const message =
        err instanceof ApiError ? err.message : t("form.errorToast");
      toast.error(message);
      setFeedback({ type: "error", message });
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => {
          setFeedback(null);
          mutation.mutate(values);
        })}
        className="space-y-5"
      >
        <div
          aria-live="polite"
          aria-atomic="true"
          className={feedback ? "block" : "sr-only"}
        >
          {feedback && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("form.nameLabel")}
                  <span aria-hidden="true" className="text-destructive ml-0.5">
                    *
                  </span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <Input
                      placeholder={t("form.namePlaceholder")}
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      className={ICON_INPUT_CLASS}
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("form.emailLabel")}
                  <span aria-hidden="true" className="text-destructive ml-0.5">
                    *
                  </span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <Input
                      type="email"
                      placeholder={t("form.emailPlaceholder")}
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      required
                      className={ICON_INPUT_CLASS}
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
          control={form.control}
          name="company"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between gap-2">
                <FormLabel>{t("form.companyLabel")}</FormLabel>
                <span className="text-xs text-slate-400">
                  {t("form.companyOptional")}
                </span>
              </div>
              <FormControl>
                <div className="relative">
                  <Building2
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    placeholder={t("form.companyPlaceholder")}
                    autoComplete="organization"
                    enterKeyHint="next"
                    className={ICON_INPUT_CLASS}
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {t("form.messageLabel")}
                <span aria-hidden="true" className="text-destructive ml-0.5">
                  *
                </span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t("form.messagePlaceholder")}
                  required
                  className="min-h-32 resize-y rounded-xl bg-slate-50/75 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-primary focus-visible:ring-primary/20"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          loading={mutation.isPending}
          className="w-full h-11 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          {mutation.isPending ? (
            t("form.submitting")
          ) : (
            <>
              <span>{t("form.submit")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <p className="text-center text-xs text-slate-500">
          {t("form.privacyNote")}
        </p>
      </form>
    </Form>
  );
}
