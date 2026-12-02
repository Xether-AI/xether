import { handleOAuthCallback } from '@/lib/server/oauth'

export async function GET(req: Request) {
  return handleOAuthCallback(req, 'enterprise')
}
