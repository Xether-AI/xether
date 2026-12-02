import { startOAuthFlow } from '@/lib/server/oauth'

export async function GET(req: Request) {
  return startOAuthFlow(req, 'enterprise')
}
