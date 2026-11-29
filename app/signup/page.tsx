import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { SignupForm } from "@/components/auth/signup-form";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { getMainFrontendUrl, safeAppRedirect } from "@/lib/security/redirect";
import { isAuthenticated } from "@/lib/server/session";

export default async function SignupPage(props: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const redirectTo = safeAppRedirect(
    searchParams.redirect,
    getMainFrontendUrl(),
  );

  if (await isAuthenticated()) redirect(redirectTo);

  const t = await getTranslations("Auth");

  return (
    <AuthSplitLayout>
      <div className="w-full max-w-md mx-auto">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xl p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />

          <SignupForm
            redirectTo={redirectTo}
            initialError={searchParams.error}
          />
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          {t("signup.hasAccount")}{" "}
          <Link
            href="/login"
            className="text-primary hover:underline font-semibold"
          >
            {t("signup.signInHere")}
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
