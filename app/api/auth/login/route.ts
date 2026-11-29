import { NextResponse } from 'next/server'
import { getBackendBaseUrl, getBackendPath } from '@/lib/server/backend'
import { setSessionCookies } from '@/lib/server/session'

export async function POST(req: Request) {
  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) {
    return NextResponse.json(
      { error: 'Backend not configured. Set XETHER_BACKEND_API_BASE_URL.' },
      { status: 501 },
    )
  }

  const path = getBackendPath('AUTH_LOGIN', '/api/v1/auth/login')
  const body = await req.json().catch(() => ({}))

  const params = new URLSearchParams()
  params.append('username', body.email || '')
  params.append('password', body.password || '')

  const upstreamRes = await fetch(new URL(path, baseUrl), {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      ...(process.env.XETHER_BACKEND_API_KEY
        ? { authorization: `Bearer ${process.env.XETHER_BACKEND_API_KEY}` }
        : {}),
    },
    body: params.toString(),
    cache: 'no-store',
  })

  const contentType = upstreamRes.headers.get('content-type') ?? ''
  const data = contentType.includes('application/json')
    ? await upstreamRes.json().catch(() => null)
    : await upstreamRes.text().catch(() => null)

  if (!upstreamRes.ok) {
    return NextResponse.json(
      typeof data === 'string' ? { error: data } : (data ?? { error: 'Login failed' }),
      { status: upstreamRes.status },
    )
  }

  const res = NextResponse.json({ ok: true })
  type TokenResponse = { access_token?: string; refresh_token?: string }
  const tokenData = data as TokenResponse | null

  return setSessionCookies(res, {
    accessToken: tokenData?.access_token ? String(tokenData.access_token) : null,
    refreshToken: tokenData?.refresh_token ? String(tokenData.refresh_token) : null,
    rememberMe: Boolean(body.rememberMe),
  })
}
