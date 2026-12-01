import { getBackendPath, proxyJson } from '@/lib/server/backend'

export async function POST(req: Request) {
  return proxyJson(req, getBackendPath('AUTH_VERIFY_RESET_CODE', '/api/v1/auth/verify-reset-code'))
}
