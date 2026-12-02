import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { POST as contactPost } from '@/app/api/forms/contact/route'
import { POST as ctaPost } from '@/app/api/forms/cta/route'
import { POST as demoPost } from '@/app/api/forms/demo/route'

describe('Website forms BFF proxy routes', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env.XETHER_BACKEND_API_BASE_URL = 'http://localhost:8000/api/v1'
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it.each([
    ['contact', contactPost, '/api/v1/forms/contact', { name: 'Ada', email: 'ada@xether.ai', message: 'Hello world from Xether!' }],
    ['demo', demoPost, '/api/v1/forms/demo', { name: 'Grace', email: 'grace@xether.ai' }],
    ['cta', ctaPost, '/api/v1/forms/cta', { email: 'cta@xether.ai' }],
  ])(
    'proxies /api/forms/%s to %s without duplicating /api/v1',
    async (slug, handler, expectedPath, payload) => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ ok: true, id: '123', message: 'Saved' }), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        }),
      )

      const req = new Request(`http://localhost:3000/api/forms/${slug}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const res = await handler(req)

      expect(res.status).toBe(201)
      expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(`http://localhost:8000${expectedPath}`)
    },
  )

  it('returns 502 when backend is unreachable and 504 on timeout', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('fetch failed'))
    const req1 = new Request('http://localhost:3000/api/forms/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Ada', email: 'ada@xether.ai', message: 'Hello world!' }),
    })
    const res1 = await contactPost(req1)
    expect(res1.status).toBe(502)

    const timeoutErr = new Error('timed out')
    timeoutErr.name = 'TimeoutError'
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(timeoutErr)
    const req2 = new Request('http://localhost:3000/api/forms/cta', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'cta@xether.ai' }),
    })
    const res2 = await ctaPost(req2)
    expect(res2.status).toBe(504)
  })
})
