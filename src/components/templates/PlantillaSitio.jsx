import { useRef } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import { useFocoAlCambiarDeRuta } from '../../hooks/useFocoAlCambiarDeRuta.js'
import { conParametro } from '../../utils/parametros.js'
import CabeceraSitio from '../organisms/CabeceraSitio.jsx'
import PieSitio from '../organisms/PieSitio.jsx'

// Lo que se está simulando, en palabras de la persona (el valor de ?simular= es técnico)
const SIMULACIONES = {
  servidor: 'el servicio caído',
  red: 'sin conexión',
  forma: 'información incompleta',
  graphql: 'el detalle de los ejercicios sin servicio',
}

/**
 * Estructura común de todas las rutas: salto al contenido, cabecera, aviso del modo demostración,
 * <Outlet /> y pie. enPlan llega desde App: el estado del plan no se lee en la presentación.
 */
export default function PlantillaSitio({ enPlan }) {
  const [parametros] = useSearchParams()
  const { pathname } = useLocation()
  const simular = parametros.get('simular')
  const sinSimular = conParametro(parametros, 'simular', '')
  const refContenido = useRef(null)
  useFocoAlCambiarDeRuta(refContenido)

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Saltar al contenido
      </a>
      <CabeceraSitio enPlan={enPlan} />
      {simular && (
        <p className="flex flex-wrap items-center justify-center gap-x-3 bg-amber-200 px-4 py-2 text-center text-sm font-semibold text-slate-900">
          Modo demostración: se simula {SIMULACIONES[simular] ?? 'una falla'}.
          <Link to={{ pathname, search: sinSimular.toString() }} className="inline-flex min-h-11 items-center underline">
            Salir del modo demostración
          </Link>
        </p>
      )}
      <main id="contenido" ref={refContenido} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <PieSitio />
    </div>
  )
}
