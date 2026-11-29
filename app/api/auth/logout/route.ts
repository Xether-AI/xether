import { NextResponse } from 'next/server'
import { getBackendBaseUrl, getBackendPath } from '@/lib/server/backend'
import { safeAppRedirect } from '@/lib/security/redirect'
import {
  clearSessionCookies,
  getAccessToken,
  getRefreshToken,
} from '@/lib/server/session'

async function revokeUpstreamTokens() {
  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) return
  const [accessToken, refreshToken] = await Promise.all([getAccessToken(), getRefreshToken()])
  if (!accessToken && !refreshToken) return

  const logoutUrl = new URL(getBackendPath('AUTH_LOGOUT', '/api/v1/auth/logout'), baseUrl)
  if (refreshToken) {
    logoutUrl.searchParams.set('refresh_token', refreshToken)
  }

  await fetch(logoutUrl, {
    method: 'POST',
    headers: {
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
    },
    cache: 'no-store',
  }).catch(() => undefined)
}

export async function POST() {
  await revokeUpstreamTokens()
  const res = NextResponse.json({ ok: true })
  return clearSessionCookies(res)
}

export async function GET(req: Request) {
  await revokeUpstreamTokens()
  const { searchParams } = new URL(req.url)
  const rawRedirect = searchParams.get('redirect')
  const safeTarget = rawRedirect ? safeAppRedirect(rawRedirect, '/') : '/'
  const redirectUrl = safeTarget.startsWith('http') ? safeTarget : new URL(safeTarget, req.url)
  const res = NextResponse.redirect(redirectUrl)
  return clearSessionCookies(res)
}
