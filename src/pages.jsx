import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ingredientsOf } from './api'
import { Card } from './components'

const field = 'min-w-0 rounded-2xl bg-white p-3 shadow-sm'
const button = 'rounded-full bg-peach px-5 py-3 font-semibold'
const names = (m) => ingredientsOf(m).map((i) => i.name.toLowerCase())
const unique = (a) => [...new Set(a.filter(Boolean))].sort()

const Grid = ({ list, favs, onFav, note }) => (
  <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    {list.map((m) => <Card key={m.idMeal} meal={m} fav={favs.includes(m.idMeal)} onFav={() => onFav(m.idMeal)} note={note?.(m)} />)}
  </ul>
)

const SLIDES = ['Discover delicious recipes.', 'Find recipes using ingredients you already have.', 'Save your favorite dishes and learn cooking step by step.']

export function Onboarding({ meals, onDone }) {
  const [n, setN] = useState(0)
  return (
    <div className="flex min-h-screen flex-col justify-end bg-coal bg-cover bg-center"
      style={meals[n * 7] && { backgroundImage: `url(${meals[n * 7].strMealThumb})` }}>
      <div className="mx-auto w-full max-w-xl rounded-t-[2rem] bg-cream p-8">
        <h1 className="text-3xl font-extrabold">{SLIDES[n]}</h1>
        <p className="my-4">Find your favorite food, explore new dishes, and learn to cook something amazing every day.</p>
        <button className={button} onClick={() => (n < 2 ? setN(n + 1) : onDone())}>{n < 2 ? 'Next' : 'Get Started'}</button>
        {n < 2 && <button className="ml-4 underline" onClick={onDone}>Skip</button>}
      </div>
    </div>
  )
}

export function Home({ meals, favs, onFav }) {
  const featured = meals[new Date().getDate() % (meals.length || 1)]
  const cats = [['area', 'Indian'], ['area', 'Chinese'], ['area', 'Italian'], ['area', 'Mexican'], ['category', 'Dessert'], ['category', 'Breakfast'], ['category', 'Vegetarian'], ['category', 'Vegan']]
  return (
    <>
      <h1 className="text-3xl font-extrabold">What are you craving today?</h1>
      {featured && (
        <Link to={`/meal/${featured.idMeal}`} className="relative mt-4 block overflow-hidden rounded-[2rem]">
          <img src={featured.strMealThumb} alt="" className="h-72 w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-black/60 p-5 text-white">
            <h2 className="text-2xl font-semibold">{featured.strMeal}</h2>
            <p>{featured.strArea} {featured.strCategory}. View recipe</p>
          </div>
        </Link>
      )}
      <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
        {cats.map(([k, v]) => <Link key={v} to={`/search?${k}=${v}`} className="shrink-0 rounded-2xl bg-white px-5 py-4 font-semibold shadow-sm">{v}</Link>)}
      </div>
      <h2 className="mt-5 text-xl font-semibold">Recipes to try</h2>
      <Grid list={meals.filter((_, i) => i % 23 === new Date().getDay()).slice(0, 12)} favs={favs} onFav={onFav} />
    </>
  )
}

export function Search({ meals, favs, onFav, status }) {
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('q') || '')
  const [recent, setRecent] = useState(() => { try { return JSON.parse(localStorage.getItem('recent')) || [] } catch { return [] } })
  const [limit, setLimit] = useState(24)
  const q = text.trim().toLowerCase()
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }) }
  const submit = (e) => {
    e.preventDefault()
    if (!q) return
    const next = [q, ...recent.filter((r) => r !== q)].slice(0, 5)
    setRecent(next)
    try { localStorage.setItem('recent', JSON.stringify(next)) } catch {}
  }
  const list = meals.filter((m) =>
    [m.strMeal, m.strCategory, m.strArea, ...names(m)].join(' ').toLowerCase().includes(q)
    && (!params.get('area') || m.strArea === params.get('area'))
    && (!params.get('category') || m.strCategory === params.get('category')))

  return (
    <>
      <form onSubmit={submit} className="flex gap-2">
        <input className={`${field} flex-1`} value={text} onChange={(e) => setText(e.target.value)} list="suggest" placeholder="Dish, ingredient or cuisine" aria-label="Search recipes" />
        <datalist id="suggest">{q.length > 1 && list.slice(0, 6).map((m) => <option key={m.idMeal} value={m.strMeal} />)}</datalist>
        {text && <button type="button" onClick={() => setText('')}>Clear</button>}
        <button className={button}>Search</button>
      </form>
      <div className="mt-3 flex gap-2">
        {[['category', 'strCategory', 'All categories'], ['area', 'strArea', 'All cuisines']].map(([k, f, label]) => (
          <select key={k} aria-label={label} className={`${field} flex-1`} value={params.get(k) || ''} onChange={(e) => set(k, e.target.value)}>
            <option value="">{label}</option>
            {unique(meals.map((m) => m[f])).map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
      {recent.length > 0 && <p className="mt-3">Recent: {recent.map((r) => <button key={r} onClick={() => setText(r)} className="mr-3 underline">{r}</button>)}</p>}
      {status === 'ready' && !list.length && <p className="mt-6">No recipes found. Try another word or change the filters.</p>}
      <Grid list={list.slice(0, limit)} favs={favs} onFav={onFav} />
      {list.length > limit && <button className={`${button} mt-6`} onClick={() => setLimit(limit + 24)}>Show more recipes</button>}
    </>
  )
}

export function Pantry({ meals, favs, onFav }) {
  const [text, setText] = useState('')
  const [items, setItems] = useState([])
  const [used, setUsed] = useState([])
  const add = (e) => {
    e.preventDefault()
    const v = text.trim().toLowerCase()
    if (v && !items.includes(v)) setItems([...items, v])
    setText('')
  }
  const has = (n) => used.some((u) => n.includes(u))
  const results = used.length ? meals.map((m) => ({ m, hits: used.filter((u) => names(m).some((n) => n.includes(u))).length }))
    .filter((x) => x.hits).sort((a, b) => b.hits - a.hits).slice(0, 24).map((x) => x.m) : []
  return (
    <>
      <h1 className="text-3xl font-extrabold">Cook with what you have</h1>
      <form onSubmit={add} className="mt-4 flex gap-2">
        <input className={`${field} flex-1`} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. potato" aria-label="Ingredient" />
        <button className={button}>Add</button>
      </form>
      <div className="my-3 flex flex-wrap gap-2">
        {items.map((i) => <button key={i} className="rounded-full bg-white px-4 py-2" aria-label={`Remove ${i}`} onClick={() => setItems(items.filter((x) => x !== i))}>{i} ×</button>)}
      </div>
      <button className={button} disabled={!items.length} onClick={() => setUsed(items)}>Find Recipes</button>
      {used.length > 0 && !results.length && <p className="mt-4">No matching recipes. Try other ingredients.</p>}
      <Grid list={results} favs={favs} onFav={onFav} note={(m) => `Missing: ${names(m).filter((n) => !has(n)).join(', ') || 'nothing'}`} />
    </>
  )
}

export function Saved({ meals, favs, onFav }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const saved = meals.filter((m) => favs.includes(m.idMeal))
  const list = saved.filter((m) => m.strMeal.toLowerCase().includes(q.toLowerCase()) && (!cat || m.strCategory === cat))
  return (
    <>
      <h1 className="text-3xl font-extrabold">Favorites</h1>
      <div className="mt-4 flex gap-2">
        <input className={`${field} flex-1`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search saved recipes" aria-label="Search saved recipes" />
        <select className={field} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All</option>{unique(saved.map((m) => m.strCategory)).map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {!list.length && <p className="mt-6">Nothing here yet. Tap a heart on any recipe to save it.</p>}
      <Grid list={list} favs={favs} onFav={onFav} />
    </>
  )
}
