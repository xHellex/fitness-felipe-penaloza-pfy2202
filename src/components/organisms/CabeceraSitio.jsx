import { Link, NavLink } from 'react-router'
import Icono from '../atoms/Icono.jsx'

const enlaces = [
  { ruta: '/', texto: 'Inicio', end: true },
  { ruta: '/entrenamientos', texto: 'Entrenamientos' },
  { ruta: '/mi-plan', texto: 'Mi plan' },
]

const clase = ({ isActive }) =>
  `inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold no-underline transition-colors sm:px-4 ${
    isActive ? 'bg-pulso-700 text-white shadow-sm' : 'text-slate-700 hover:bg-pulso-50 hover:text-pulso-900'
  }`

/** Marca y menú principal. enPlan: cuántos entrenamientos hay en "Mi plan". */
export default function CabeceraSitio({ enPlan = 0 }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2">
        <Link to="/" className="flex min-h-11 items-center gap-2 no-underline">
          <span className="grid size-10 place-items-center rounded-xl bg-pulso-700 text-white">
            <Icono nombre="pulso" className="size-6" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold text-slate-900">Pulso</span>
            <span className="text-xs text-slate-600">Tus entrenamientos</span>
          </span>
        </Link>
        <nav aria-label="Menú principal">
          <ul className="flex flex-wrap items-center gap-1">
            {enlaces.map(({ ruta, texto, end }) => (
              <li key={ruta}>
                <NavLink to={ruta} end={end} className={clase}>
                  {texto}
                  {ruta === '/mi-plan' && enPlan > 0 && (
                    <span className="rounded-full bg-white px-2 text-xs text-pulso-900 ring-1 ring-pulso-100">
                      {enPlan}<span className="sr-only"> en el plan</span>
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
