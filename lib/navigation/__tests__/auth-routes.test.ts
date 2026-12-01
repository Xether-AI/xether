import { describe, expect, it } from "vitest";

import { isAuthRoutePath } from "@/lib/navigation/auth-routes";

describe("isAuthRoutePath", () => {
  it("matches /login, /signup, and /reset-password routes and subpaths", () => {
    expect(isAuthRoutePath("/login")).toBe(true);
    expect(isAuthRoutePath("/signup")).toBe(true);
    expect(isAuthRoutePath("/reset-password")).toBe(true);
    expect(isAuthRoutePath("/reset-password/confirm")).toBe(true);
    expect(isAuthRoutePath("/login/sso")).toBe(true);
  });

  it("ignores non-auth routes, prefix lookalikes, and empty pathnames", () => {
    expect(isAuthRoutePath("/")).toBe(false);
    expect(isAuthRoutePath("/contact")).toBe(false);
    expect(isAuthRoutePath("/pricing")).toBe(false);
    expect(isAuthRoutePath("/reset-password-help")).toBe(false);
    expect(isAuthRoutePath(null)).toBe(false);
    expect(isAuthRoutePath(undefined)).toBe(false);
    expect(isAuthRoutePath("")).toBe(false);
  });
});
