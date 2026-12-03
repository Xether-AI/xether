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

import { isAuthenticated, SESSION_COOKIE_ACCESS } from '@/lib/server/session'

describe('isAuthenticated', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    cookieValues.clear()
    process.env.XETHER_BACKEND_API_BASE_URL = 'http://localhost:8000/api/v1'
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('returns false without calling backend when access cookie is missing', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    expect(await isAuthenticated()).toBe(false)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('returns true only when backend /api/v1/auth/me returns 200', async () => {
    cookieValues.set(SESSION_COOKIE_ACCESS, 'valid-jwt-token')
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: 1, email: 'user@xether.ai' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    expect(await isAuthenticated()).toBe(true)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe('http://localhost:8000/api/v1/auth/me')
    const headers = fetchSpy.mock.calls[0]?.[1]?.headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer valid-jwt-token')
  })

  it('returns false when backend rejects expired/revoked token with 401', async () => {
    cookieValues.set(SESSION_COOKIE_ACCESS, 'expired-jwt-token')
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Could not validate credentials' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    )

    expect(await isAuthenticated()).toBe(false)
  })

  it('returns false on network error or missing backend base URL', async () => {
    cookieValues.set(SESSION_COOKIE_ACCESS, 'some-token')
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('fetch failed'))
    expect(await isAuthenticated()).toBe(false)

    delete process.env.XETHER_BACKEND_API_BASE_URL
    delete process.env.BACKEND_API_BASE_URL
    expect(await isAuthenticated()).toBe(false)
  })
})
