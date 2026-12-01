import { getBackendPath, proxyJson } from '@/lib/server/backend'

export async function POST(req: Request) {
  return proxyJson(req, getBackendPath('AUTH_REGISTER_START', '/api/v1/auth/register/start'))
}
