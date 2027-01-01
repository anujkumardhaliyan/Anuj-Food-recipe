// Backend: a small proxy so the browser never calls TheMealDB (or sees a key) directly
const ALLOWED = ['search.php', 'lookup.php']

export default async (req) => {
  const url = new URL(req.url)
  const endpoint = url.pathname.replace('/api/', '')
  if (req.method !== 'GET' || !ALLOWED.includes(endpoint))
    return Response.json({ error: 'Not found' }, { status: 404 })

  const key = process.env.MEALDB_KEY || '1'
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/${key}/${endpoint}${url.search}`)
    if (!res.ok) throw new Error(res.status)
    return Response.json(await res.json(), {
      headers: { 'Cache-Control': 'public, max-age=3600' },
    })
  } catch {
    return Response.json({ error: 'Recipe service unavailable' }, { status: 502 })
  }
}

export const config = { path: '/api/*' }
