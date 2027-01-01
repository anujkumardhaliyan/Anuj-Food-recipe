import { useEffect, useState } from 'react'
import { HashRouter, Routes, Route, NavLink, useParams } from 'react-router-dom'
import { getAllMeals } from './api'
import { Details } from './components'
import { Home, Search, Pantry, Saved, Onboarding } from './pages'

function useStored(key, start) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? start } catch { return start }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch {} }, [key, value])
  return [value, setValue]
}

function DetailsRoute(props) {
  return <Details id={useParams().id} {...props} />
}

export default function App() {
  const [meals, setMeals] = useState([])
  const [status, setStatus] = useState('loading')
  const [favs, setFavs] = useStored('favorites', [])
  const [seen, setSeen] = useStored('onboarded', false)
  const load = () => {
    setStatus('loading')
    getAllMeals(setMeals).then(() => setStatus('ready')).catch(() => setStatus('error'))
  }
  useEffect(load, [])
  const toggle = (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))
  const shared = { meals, favs, onFav: toggle, status }

  if (!seen) return <Onboarding meals={meals} onDone={() => setSeen(true)} />
  return (
    <HashRouter>
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-28">
        {status === 'loading' && <p role="status" className="mb-3">Loading recipes…</p>}
        {status === 'error' && <p className="mb-3">Recipes could not be loaded. <button onClick={load} className="underline">Try again</button></p>}
        <Routes>
          <Route path="/" element={<Home {...shared} />} />
          <Route path="/search" element={<Search {...shared} />} />
          <Route path="/ingredients" element={<Pantry {...shared} />} />
          <Route path="/saved" element={<Saved {...shared} />} />
          <Route path="/meal/:id" element={<DetailsRoute favs={favs} onFav={toggle} />} />
        </Routes>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-10 bg-coal pb-[env(safe-area-inset-bottom)] text-white">
        <div className="mx-auto flex max-w-xl justify-around">
          {[['/', 'Home'], ['/search', 'Search'], ['/ingredients', 'My ingredients'], ['/saved', 'Favorites']].map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `py-4 text-sm font-semibold ${isActive ? 'text-peach' : ''}`}>{label}</NavLink>
          ))}
        </div>
      </nav>
    </HashRouter>
  )
}
