import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const cookieValues = new Map<string, string>()

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieValues.get(name)
      return value === undefined ? undefined : { name, value }
    },
  }),
}))

import { handleOAuthCallback, startOAuthFlow } from '@/lib/server/oauth'

describe('Website secret-free OAuth BFF helpers', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    cookieValues.clear()
    process.env.XETHER_BACKEND_API_BASE_URL = 'http://backend:8000'
    process.env.NEXT_PUBLIC_FRONTEND_APP_URL = 'http://localhost:3001'
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('11111111-2222-3333-4444-555555555555')
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('startOAuthFlow calls backend authorize endpoint and redirects browser to public IdP URL', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          provider: 'google',
          authorize_url: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=abc&state=111',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const req = new Request('http://localhost:3000/api/auth/oauth2/google?next=/datasets')
    const res = await startOAuthFlow(req, 'google')

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const calledUrl = String(fetchSpy.mock.calls[0]?.[0])
    expect(calledUrl).toContain('http://backend:8000/api/v1/auth/oauth/google/authorize')
    expect(calledUrl).toContain(
      `redirect_uri=${encodeURIComponent('http://localhost:3000/api/auth/oauth2/google/callback')}`,
    )

    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth?client_id=abc&state=111',
    )
    const stateCookie = res.cookies.get('xether_oauth_state')
    expect(stateCookie?.value).toBe('11111111-2222-3333-4444-555555555555')
    expect(stateCookie?.path).toBe('/')
    expect(res.cookies.get('xether_oauth_next')?.value).toBe('/datasets')
  })

  it('handleOAuthCallback falls back to Cookie header when cookies() store is empty', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: 'xether-jwt-header-fallback',
          refresh_token: 'xether-refresh-header-fallback',
          token_type: 'bearer',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const req = new Request(
      'http://localhost:3000/api/auth/oauth2/google/callback?code=g-code&state=header-state-1234',
      {
        headers: {
          cookie: 'xether_oauth_state=header-state-1234; xether_oauth_next=%2Fpipelines',
        },
      },
    )
    const res = await handleOAuthCallback(req, 'google')

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost:3001/pipelines')
    expect(res.cookies.get('xether_access_token')?.value).toBe('xether-jwt-header-fallback')
  })

  it('handleOAuthCallback rejects mismatched state cookies', async () => {
    cookieValues.set('xether_oauth_state', 'expected-state-value')

    const req = new Request(
      'http://localhost:3000/api/auth/oauth2/github/callback?code=abc&state=wrong-state',
    )
    const res = await handleOAuthCallback(req, 'github')

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/login?error=Invalid+or+expired+OAuth+state')
  })

  it('handleOAuthCallback forwards 409 manual-linking message to /login?error=...', async () => {
    cookieValues.set('xether_oauth_state', 'valid-state-1234')

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          detail:
            'An account with this email already exists. Please sign in with your password and link your Google account from Account Settings.',
        }),
        { status: 409, headers: { 'content-type': 'application/json' } },
      ),
    )

    const req = new Request(
      'http://localhost:3000/api/auth/oauth2/google/callback?code=auth-code&state=valid-state-1234',
    )
    const res = await handleOAuthCallback(req, 'google')

    expect(res.status).toBe(307)
    const location = res.headers.get('location') ?? ''
    expect(location).toContain('/login?error=')
    expect(new URL(location).searchParams.get('error')).toContain('Account Settings')
  })

  it('handleOAuthCallback sets HttpOnly session cookies and redirects to Main Frontend', async () => {
    cookieValues.set('xether_oauth_state', 'valid-state-1234')
    cookieValues.set('xether_oauth_next', '/pipelines')

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: 'xether-jwt-access',
          refresh_token: 'xether-jwt-refresh',
          token_type: 'bearer',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const req = new Request(
      'http://localhost:3000/api/auth/oauth2/callback?code=ent-code&state=valid-state-1234',
    )
    const res = await handleOAuthCallback(req, 'enterprise')

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      'http://backend:8000/api/v1/auth/oauth/enterprise/exchange',
    )
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost:3001/pipelines')
    expect(res.cookies.get('xether_access_token')?.value).toBe('xether-jwt-access')
    expect(res.cookies.get('xether_refresh_token')?.value).toBe('xether-jwt-refresh')
  })
})
