import { getBackendPath, proxyJson } from '@/lib/server/backend'

export async function POST(req: Request) {
  const path = getBackendPath('DEMO_REQUEST', '/api/v1/forms/demo')
  return proxyJson(req, path)
}

