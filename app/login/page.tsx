import { redirect } from "next/navigation";

import { AuthLoginCard } from "@/components/auth/auth-login-card";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { getMainFrontendUrl, safeAppRedirect } from "@/lib/security/redirect";
import { isAuthenticated } from "@/lib/server/session";

export default async function LoginPage(props: {
  searchParams: Promise<{ redirect?: string; error?: string; mode?: string }>;
}) {
  const searchParams = await props.searchParams;
  const redirectTo = safeAppRedirect(
    searchParams.redirect,
    getMainFrontendUrl(),
  );

  if (await isAuthenticated()) redirect(redirectTo);

  const initialMode = searchParams.mode === "forgot" ? "forgot" : "login";

  return (
    <AuthSplitLayout>
      <AuthLoginCard
        redirectTo={redirectTo}
        initialError={searchParams.error}
        initialMode={initialMode}
      />
    </AuthSplitLayout>
  );
}
