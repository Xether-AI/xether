"use client";

import React from "react";
import { Github, Twitch, Twitter, Youtube } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { HuggingFaceLogo } from "./BrandLogos";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function FooterBottomBar({ className }: { className?: string }) {
  const t = useTranslations("Footer");

  return (
    <div
      className={cn(
        "border-t border-slate-200/90 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500",
        className,
      )}
    >
      <p>{t("copyright")}</p>
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
        <span>{t("legal")}</span>
        <LanguageSwitcher />
        <div className="flex items-center gap-3.5">
          <a
            href="https://github.com/xether-ai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-slate-500 hover:text-primary transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href="https://twitter.com/xetherai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
            className="text-slate-500 hover:text-primary transition-colors"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href="https://twitch.tv/xetherai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitch"
            className="text-slate-500 hover:text-primary transition-colors"
          >
            <Twitch className="w-4 h-4" />
          </a>
          <a
            href="https://youtube.com/@xetherai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
            className="text-slate-500 hover:text-primary transition-colors"
          >
            <Youtube className="w-4 h-4" />
          </a>
          <a
            href="https://huggingface.co/xether-ai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Hugging Face"
            className="text-slate-500 hover:text-primary transition-colors"
          >
            <HuggingFaceLogo className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
