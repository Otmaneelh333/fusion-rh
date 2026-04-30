import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const secret = request.headers.get('X-Secret')
  if (secret !== process.env.WEBHOOK_SECRET) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { event_type, dossier_id, data } = body as {
    event_type?: string
    dossier_id?: string
    data?: unknown
  }

  console.log('[Fusion AI Webhook]', event_type, dossier_id)

  return Response.json({ received: true, event_type })
}
