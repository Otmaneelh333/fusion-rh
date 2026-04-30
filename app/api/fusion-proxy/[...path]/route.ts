import { NextRequest } from 'next/server'

const FUSION_BASE = 'https://fusion-ai-api.medifus.dev/webhooks'

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } },
) {
  const path = params.path.join('/')
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  try {
    const res = await fetch(`${FUSION_BASE}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    let data: unknown
    const ct = res.headers.get('content-type') ?? ''
    if (ct.includes('application/json')) {
      data = await res.json()
    } else {
      data = { raw: await res.text() }
    }

    return Response.json(data, { status: res.status })
  } catch (err) {
    console.error('[fusion-proxy] error', err)
    return Response.json(
      { error: err instanceof Error ? err.message : 'Proxy error' },
      { status: 502 },
    )
  }
}
