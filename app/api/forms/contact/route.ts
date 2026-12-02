import { getBackendPath, proxyJson } from '@/lib/server/backend'

export async function POST(req: Request) {
  const path = getBackendPath('CONTACT_FORM', '/api/v1/forms/contact')
  return proxyJson(req, path)
}

