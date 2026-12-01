import { NextResponse } from 'next/server'
import { getBackendBaseUrl, getBackendPath } from '@/lib/server/backend'

export async function GET(req: Request) {
  const baseUrl = getBackendBaseUrl()
  if (!baseUrl) {
    return NextResponse.json(
      { error: 'Backend not configured. Set XETHER_BACKEND_API_BASE_URL.' },
      { status: 501 },
    )
  }

  const { searchParams } = new URL(req.url)
  const username = searchParams.get('username') || ''
  const url = new URL(getBackendPath('AUTH_CHECK_USERNAME', '/api/v1/auth/check-username'), baseUrl)
  url.searchParams.set('username', username)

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
  return NextResponse.json(data ?? { username, available: false }, { status: upstreamRes.status })
}
