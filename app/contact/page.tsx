import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  Clock,
  Cloud,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { ContactForm } from "@/components/ContactForm";
import { FooterBottomBar } from "@/components/FooterBottomBar";

const HIGHLIGHT_STYLES = [
  {
    icon: Cloud,
    iconWrap: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    icon: ShieldCheck,
    iconWrap: "border-sky-200 bg-sky-50 text-sky-700",
  },
  {
    icon: Layers,
    iconWrap: "border-violet-200 bg-violet-50 text-violet-700",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function ContactPage() {
  const t = await getTranslations("Contact");
  const highlights = t.raw("highlights") as Array<{
    title: string;
    description: string;
  }>;

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-background text-foreground">
      {/* Light Architectural Grid + Ambient Washes */}
      <div className="pointer-events-none absolute inset-0 opacity-35">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="contact-architectural-grid"
              width="44"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="rgba(15, 23, 42, 0.06)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#contact-architectural-grid)" />
        </svg>
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 48% at 14% 16%, rgba(14, 165, 122, 0.10), transparent 70%), radial-gradient(ellipse 50% 48% at 86% 80%, rgba(14, 165, 233, 0.08), transparent 70%)",
        }}
      />

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 pb-16 pt-28 sm:pt-32">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-2xs transition-colors hover:border-primary/40 hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("backToHome")}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Enterprise Context & Trust Signals */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>{t("badge")}</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                {t("title")}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                {t("subtitle")}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs">
              <Clock className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>{t("responseBadge")}</span>
            </div>

            <div className="pt-2 space-y-4">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                {t("highlightsTitle")}
              </p>
              <ul className="space-y-4">
                {highlights.map((item, idx) => {
                  const style = HIGHLIGHT_STYLES[idx % HIGHLIGHT_STYLES.length];
                  const Icon = style.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${style.iconWrap}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="space-y-0.5">
                        <h2 className="text-sm font-semibold text-slate-900">
                          {item.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-4 sm:p-5 space-y-3 shadow-2xs">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                {t("directTitle")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-sm">
                <a
                  href="mailto:engineering@xether.ai"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-slate-700 transition-colors hover:border-primary/40 hover:bg-white hover:text-slate-900"
                >
                  <Mail className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500">{t("directEmailLabel")}</p>
                    <p className="font-mono text-xs font-semibold truncate">
                      engineering@xether.ai
                    </p>
                  </div>
                </a>
                <a
                  href="mailto:security@xether.ai"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-slate-700 transition-colors hover:border-primary/40 hover:bg-white hover:text-slate-900"
                >
                  <Lock className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500">{t("directSecurityLabel")}</p>
                    <p className="font-mono text-xs font-semibold truncate">
                      security@xether.ai
                    </p>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated White Form Card */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xl p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.10)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />
              <div className="mb-6 space-y-1.5">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  {t("cardTitle")}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t("cardSubtitle")}
                </p>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full px-6 pb-10">
        <div className="max-w-6xl mx-auto">
          <FooterBottomBar />
        </div>
      </footer>
    </div>
  );
}
