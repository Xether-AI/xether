export const AUTH_ROUTES = ["/login", "/signup", "/reset-password"] as const;

/** Returns true when the given pathname belongs to an authentication route. */
export function isAuthRoutePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}
