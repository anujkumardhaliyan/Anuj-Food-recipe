async function get(path) {
  const res = await fetch(`/api/${path}`, { signal: AbortSignal.timeout(10000) })
  if (!res.ok) throw new Error('Request failed')
  return (await res.json()).meals || []
}

// Load a few letters at a time and show cards as soon as they arrive
export async function getAllMeals(onData) {
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('')
  const all = []
  for (let i = 0; i < letters.length; i += 4) {
    const groups = await Promise.allSettled(letters.slice(i, i + 4).map((l) => get(`search.php?f=${l}`)))
    groups.forEach((g) => g.status === 'fulfilled' && all.push(...g.value))
    if (all.length) onData([...all].sort((a, b) => a.strMeal.localeCompare(b.strMeal)))
    else if (i >= 4) break
  }
  if (!all.length) throw new Error('No recipes loaded')
}

export const getMeal = async (id) => (await get(`lookup.php?i=${encodeURIComponent(id)}`))[0]

export const ingredientsOf = (meal) =>
  Array.from({ length: 20 }, (_, i) => ({
    name: meal[`strIngredient${i + 1}`]?.trim(),
    measure: meal[`strMeasure${i + 1}`]?.trim(),
  })).filter((x) => x.name)
