import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMeal, ingredientsOf } from './api'

export function FavButton({ active, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
      className={`h-11 w-11 shrink-0 rounded-full bg-white text-2xl shadow ${active ? 'text-chili' : 'text-gray-400'}`}>
      {active ? '♥' : '♡'}
    </button>
  )
}

export function Card({ meal, fav, onFav, note }) {
  return (
    <li className="relative">
      <Link to={`/meal/${meal.idMeal}`} className="block">
        <img src={meal.strMealThumb} alt="" loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
        <h2 className="mt-2 font-semibold leading-tight">{meal.strMeal}</h2>
        <p className="text-sm text-leaf">{meal.strArea} {meal.strCategory}</p>
        {note && <p className="text-sm">{note}</p>}
      </Link>
      <div className="absolute right-2 top-2"><FavButton active={fav} onClick={onFav} /></div>
    </li>
  )
}

export function Details({ id, favs, onFav }) {
  const [meal, setMeal] = useState()
  const [error, setError] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    setMeal(undefined)
    setError(false)
    getMeal(id).then((m) => (m ? setMeal(m) : setError(true))).catch(() => setError(true))
  }, [id])

  const back = <Link to="/" className="inline-block py-3 font-semibold text-leaf underline">Back to home</Link>
  if (error) return <div>{back}<p>This recipe could not be loaded. Check your connection and refresh.</p></div>
  if (!meal) return <div>{back}<p role="status">Loading recipe…</p></div>

  return (
    <article>
      {back}
      <div className="grid gap-8 md:grid-cols-[2fr_3fr]">
        <div>
          <img src={meal.strMealThumb} alt={meal.strMeal} className="w-full rounded-3xl" />
          <h2 className="mt-6 text-xl font-semibold">Ingredients</h2>
          <ul className="mt-2 divide-y divide-leaf/20">
            {ingredientsOf(meal).map((x, i) => (
              <li key={i} className="flex justify-between gap-4 py-2">
                <label className="flex gap-2"><input type="checkbox" />{x.name}</label><span className="text-right text-leaf">{x.measure}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-extrabold sm:text-5xl">{meal.strMeal}</h1>
            <FavButton active={favs.includes(meal.idMeal)} onClick={() => onFav(meal.idMeal)} />
          </div>
          <p className="mt-2 text-leaf">{meal.strCategory}, {meal.strArea}</p>
          <div className="mt-4 flex gap-4 underline">
            <button onClick={() => (navigator.share ? navigator.share({ title: meal.strMeal, url: location.href }) : navigator.clipboard.writeText(location.href).then(() => alert('Link copied'))).catch(() => {})}>Share recipe</button>
            <button onClick={() => window.print()}>Print recipe</button>
          </div>
          {meal.strYoutube && (
            <a href={meal.strYoutube} target="_blank" rel="noreferrer"
              className="mt-4 inline-block rounded-full bg-chili px-5 py-3 font-semibold text-white">Watch video</a>
          )}
          <h2 className="mt-6 text-xl font-semibold">Instructions</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{meal.strInstructions}</p>
        </div>
      </div>
    </article>
  )
}
