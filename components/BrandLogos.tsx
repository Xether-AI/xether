import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * Minimalist Iris 45° geometric emblem for Xether AI.
 */
export function XetherBrandMark({
  size = 28,
  variant: _variant = "light",
  className = "",
}: LogoProps & { variant?: "dark" | "light" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="8 8 48 48"
      fill="currentColor"
      className={`shrink-0 text-primary ${className}`}
      aria-hidden="true"
    >
      <path d="M 42 11.29 A 23 23 0 0 1 54.20 38 H 42 Z" transform="rotate(45 32 32)" />
      <path d="M 42 11.29 A 23 23 0 0 1 54.20 38 H 42 Z" transform="rotate(135 32 32)" />
      <path d="M 42 11.29 A 23 23 0 0 1 54.20 38 H 42 Z" transform="rotate(225 32 32)" />
      <path d="M 42 11.29 A 23 23 0 0 1 54.20 38 H 42 Z" transform="rotate(315 32 32)" />
    </svg>
  );
}

/**
 * Horizontal Iris 45° mark (primary) paired with SN Pro wordmark (secondary).
 */
export function XetherLogo({
  size = 28,
  variant = "light",
  className = "",
}: LogoProps & { variant?: "dark" | "light" }) {
  const textColor = variant === "dark" ? "text-slate-50" : "text-foreground";
  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <XetherBrandMark size={size} variant={variant} />
      <span
        className={`font-sans text-lg leading-none tracking-[-0.02em] ${textColor}`}
      >
        <span className="font-bold">Xether</span>{" "}
        <span className="font-normal opacity-75">AI</span>
      </span>
    </span>
  );
}

/**
 * Cloud-prism emblem for the xether-cloud Organization switcher (replaces XC initials).
 */
export function XetherCloudLogo({ size = 18, className = "" }: LogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded bg-slate-900 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M6.5 18h11a4 4 0 0 0 .7-7.94A5.5 5.5 0 0 0 7.45 8.5 4.2 4.2 0 0 0 6.5 18Z"
          fill="#78FCD6"
        />
        <circle cx="12.5" cy="13" r="1.9" fill="#0F172A" />
      </svg>
    </span>
  );
}

function BrandImage({
  src,
  size = 20,
  className = "",
}: LogoProps & { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/* ─── Official Partner Company Logos (Full Color) ─────────────────────────── */

export function OpenAILogo({ size = 20, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/openai.svg" size={size} className={className} />;
}

export function DatabricksLogo({ size = 20, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/databricks.svg" size={size} className={className} />;
}

export function SnowflakeLogo({ size = 20, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/snowflake.svg" size={size} className={className} />;
}

export function HuggingFaceLogo({ size = 20, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/huggingface.svg" size={size} className={className} />;
}

export function StripeLogo({ size = 20, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/stripe.svg" size={size} className={className} />;
}

export function VercelLogo({ size = 20, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/vercel.svg" size={size} className={className} />;
}

/* ─── Official Data Stack & Connector Logos (Full Color) ──────────────────── */

export function PostgresLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/postgresql.svg" size={size} className={className} />;
}

export function DuckDBLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/duckdb.svg" size={size} className={className} />;
}

export function AmazonS3Logo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/amazons3.svg" size={size} className={className} />;
}

export function MinIOLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/minio.svg" size={size} className={className} />;
}

export function PolarsLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/polars.svg" size={size} className={className} />;
}

export function NatsLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/nats.svg" size={size} className={className} />;
}

export function PrefectLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/prefect.svg" size={size} className={className} />;
}

export function RedisLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/redis.svg" size={size} className={className} />;
}

export function RestApiLogo({ size = 18, className = "" }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#065F46" />
      <path
        d="M9 8 5.5 12 9 16M15 8l3.5 4L15 16M13 7l-2 10"
        fill="none"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoLogo({ size = 18, className = "" }: LogoProps) {
  return <BrandImage src="/logos/brands/go.svg" size={size} className={className} />;
}
