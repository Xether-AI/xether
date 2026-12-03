import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'
import { buildBackendUrl, getBackendBaseUrl } from '@/lib/server/backend'

export const SESSION_COOKIE_ACCESS = 'xether_access_token'
export const SESSION_COOKIE_REFRESH = 'xether_refresh_token'

export function getSessionCookieDomain() {
  const configured = process.env.XETHER_SESSION_COOKIE_DOMAIN?.trim()
  return configured ? configured : undefined
}

export function setSessionCookies(
  res: NextResponse,
  {
    accessToken,
    refreshToken,
    rememberMe = false,
  }: {
    accessToken?: string | null
    refreshToken?: string | null
    rememberMe?: boolean
  },
) {
  const secure = process.env.NODE_ENV === 'production'
  const domain = getSessionCookieDomain()
  const baseOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    ...(domain ? { domain } : {}),
  }

  if (accessToken) {
    res.cookies.set(SESSION_COOKIE_ACCESS, accessToken, {
      ...baseOptions,
      maxAge: rememberMe ? 60 * 60 * 24 * 7 : 60 * 60,
    })
  }

  if (refreshToken) {
    res.cookies.set(SESSION_COOKIE_REFRESH, refreshToken, {
      ...baseOptions,
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7,
    })
  }

  return res
}

export function clearSessionCookies(res: NextResponse) {
  const secure = process.env.NODE_ENV === 'production'
  const domain = getSessionCookieDomain()
  const clearOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 0,
    ...(domain ? { domain } : {}),
  }

  res.cookies.set(SESSION_COOKIE_ACCESS, '', clearOptions)
  res.cookies.set(SESSION_COOKIE_REFRESH, '', clearOptions)
  return res
}

export async function getAccessToken() {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE_ACCESS)?.value ?? null
}

export async function getRefreshToken() {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE_REFRESH)?.value ?? null
}

export async function isAuthenticated() {
  const token = await getAccessToken()
  if (!token) return false

  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) return false

  try {
    const res = await fetch(buildBackendUrl('/api/v1/auth/me', baseUrl), {
      method: 'GET',
      headers: {
        authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    })
    return res.ok
  } catch {
    return false
  }
}
