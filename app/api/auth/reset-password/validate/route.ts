import { NextResponse } from 'next/server'
import { getBackendBaseUrl, getBackendPath } from '@/lib/server/backend'

export async function GET(req: Request) {
  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) {
    return NextResponse.json(
      { valid: false, reason: 'Backend not configured' },
      { status: 501 },
    )
  }

  const { searchParams } = new URL(req.url)
  const token = searchParams.get('token') || ''
  const url = new URL(
    getBackendPath('AUTH_RESET_PASSWORD_VALIDATE', '/api/v1/auth/reset-password/validate'),
    baseUrl,
  )
  url.searchParams.set('token', token)

  const upstreamRes = await fetch(url, {
    method: 'GET',
    headers: {
      ...(process.env.XETHER_BACKEND_API_KEY
        ? { authorization: `Bearer ${process.env.XETHER_BACKEND_API_KEY}` }
        : {}),
    },
    cache: 'no-store',
  })

  const data = await upstreamRes.json().catch(() => null)
  return NextResponse.json(data ?? { valid: false, reason: 'invalid' }, { status: upstreamRes.status })
}
