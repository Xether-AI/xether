import { getBackendPath, proxyJson } from '@/lib/server/backend'

export async function POST(req: Request) {
  return proxyJson(req, getBackendPath('AUTH_REGISTER_RESEND', '/api/v1/auth/register/resend'))
}
