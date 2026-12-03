import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { safeRelativeRedirect } from '@/lib/security/redirect'
import {
  buildBackendUrl,
  getAppRedirect,
  getBackendBaseUrl,
  redirectToLoginWithError,
} from '@/lib/server/backend'
import { setSessionCookies } from '@/lib/server/session'

export type OAuthProvider = 'google' | 'github' | 'gitlab' | 'enterprise'

const OAUTH_STATE_COOKIE = 'xether_oauth_state'
const OAUTH_NEXT_COOKIE = 'xether_oauth_next'
const STATE_COOKIE_PATH = '/'

function getCallbackPath(provider: OAuthProvider): string {
  return provider === 'enterprise'
    ? '/api/auth/oauth2/callback'
    : `/api/auth/oauth2/${provider}/callback`
}

function readCookieFromHeader(req: Request, name: string): string | null {
  const cookieHeader = req.headers.get('cookie')
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex === -1) continue
    const key = part.slice(0, eqIndex).trim()
    if (key === name) {
      const rawValue = part.slice(eqIndex + 1).trim()
      try {
        return decodeURIComponent(rawValue)
      } catch {
        return rawValue
      }
    }
  }
  return null
}

function stateCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: STATE_COOKIE_PATH,
    maxAge,
  }
}

function clearOAuthCookies(res: NextResponse) {
  res.cookies.set(OAUTH_STATE_COOKIE, '', stateCookieOptions(0))
  res.cookies.set(OAUTH_NEXT_COOKIE, '', stateCookieOptions(0))
  return res
}

function extractUpstreamError(data: unknown, fallback: string): string {
  if (typeof data === 'string' && data.trim()) return data
  if (typeof data === 'object' && data !== null) {
    const record = data as Record<string, unknown>
    if (typeof record.detail === 'string' && record.detail.trim()) return record.detail
    if (typeof record.error === 'string' && record.error.trim()) return record.error
  }
  return fallback
}

function failOAuth(req: Request, message: string) {
  return clearOAuthCookies(redirectToLoginWithError(req, message))
}

export async function startOAuthFlow(req: Request, provider: OAuthProvider) {
  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) {
    return failOAuth(req, 'Backend is not configured.')
  }

  const requestUrl = new URL(req.url)
  const state = crypto.randomUUID()
  const redirectUri = `${requestUrl.origin}${getCallbackPath(provider)}`

  const authorizeEndpoint = buildBackendUrl(`/api/v1/auth/oauth/${provider}/authorize`, baseUrl)
  authorizeEndpoint.searchParams.set('redirect_uri', redirectUri)
  authorizeEndpoint.searchParams.set('state', state)

  let upstreamRes: Response
  try {
    upstreamRes = await fetch(authorizeEndpoint, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    return failOAuth(req, 'Unable to reach authentication service. Please try again.')
  }

  const data = (await upstreamRes.json().catch(() => null)) as {
    authorize_url?: string
    detail?: string
    error?: string
  } | null

  if (!upstreamRes.ok || !data?.authorize_url) {
    return failOAuth(
      req,
      extractUpstreamError(data, `${provider.toUpperCase()} sign-in is not configured.`),
    )
  }

  const res = NextResponse.redirect(data.authorize_url, 302)
  res.cookies.set(OAUTH_STATE_COOKIE, state, stateCookieOptions(10 * 60))

  const next = requestUrl.searchParams.get('next')
  const safeNext = next ? safeRelativeRedirect(next, '') : ''
  if (safeNext) {
    res.cookies.set(OAUTH_NEXT_COOKIE, safeNext, stateCookieOptions(10 * 60))
  }

  return res
}

export async function handleOAuthCallback(req: Request, provider: OAuthProvider) {
  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) {
    return failOAuth(req, 'Backend is not configured.')
  }

  const requestUrl = new URL(req.url)
  const providerError =
    requestUrl.searchParams.get('error_description') || requestUrl.searchParams.get('error')
  if (providerError) {
    return failOAuth(req, providerError)
  }

  const code = requestUrl.searchParams.get('code')
  const state = requestUrl.searchParams.get('state')
  const cookieStore = await cookies()
  const storedState =
    cookieStore.get(OAUTH_STATE_COOKIE)?.value ??
    readCookieFromHeader(req, OAUTH_STATE_COOKIE)
  const storedNext =
    cookieStore.get(OAUTH_NEXT_COOKIE)?.value ??
    readCookieFromHeader(req, OAUTH_NEXT_COOKIE)

  if (!code) {
    return failOAuth(req, 'Missing OAuth authorization code.')
  }
  if (!state || !storedState || state !== storedState) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[OAuth] State validation failed', {
        provider,
        hasQueryState: Boolean(state),
        hasCookieState: Boolean(storedState),
        matched: Boolean(state && storedState && state === storedState),
      })
    }
    return failOAuth(req, 'Invalid or expired OAuth state. Please try again.')
  }

  const redirectUri = `${requestUrl.origin}${getCallbackPath(provider)}`
  const exchangeEndpoint = buildBackendUrl(`/api/v1/auth/oauth/${provider}/exchange`, baseUrl)

  let upstreamRes: Response
  try {
    upstreamRes = await fetch(exchangeEndpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        code,
        state,
        redirect_uri: redirectUri,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    return failOAuth(req, 'Sign-in failed while contacting backend. Please try again.')
  }

  const tokenData = (await upstreamRes.json().catch(() => null)) as {
    access_token?: string
    refresh_token?: string
    detail?: string
    error?: string
  } | null

  if (!upstreamRes.ok || !tokenData?.access_token) {
    return failOAuth(req, extractUpstreamError(tokenData, 'OAuth sign-in failed.'))
  }

  const nextTarget = requestUrl.searchParams.get('next') || storedNext
  const res = NextResponse.redirect(getAppRedirect(req, nextTarget))
  clearOAuthCookies(res)
  return setSessionCookies(res, {
    accessToken: String(tokenData.access_token),
    refreshToken: tokenData.refresh_token ? String(tokenData.refresh_token) : null,
    rememberMe: true,
  })
}
