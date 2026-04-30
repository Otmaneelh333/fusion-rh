export const fusionPost = async (path: string, body: object) => {
  const res = await fetch(`/api/fusion-proxy/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Fusion AI error: ${res.status}`)
  return res.json()
}
