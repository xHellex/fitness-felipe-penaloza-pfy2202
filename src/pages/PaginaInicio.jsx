import { Link } from 'react-router'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { CATEGORIAS } from '../utils/catalogo.js'

/** Inicio: qué es Pulso y los accesos a la lista, completa o por categoría. */
export default function PaginaInicio() {
  useTituloPagina('Inicio')

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 tabIndex={-1} className="text-4xl font-bold">Pulso</h1>
        <p className="max-w-2xl text-lg text-slate-700">
          Encuentra un entrenamiento a tu medida y revisa sus ejercicios, series, repeticiones y las calorías que quema.
        </p>
        <Link to="/entrenamientos" className="btn btn-primario self-start">Ver entrenamientos</Link>
      </div>
      <nav aria-labelledby="titulo-categorias" className="flex flex-col gap-3">
        <h2 id="titulo-categorias" className="text-xl font-bold">Por categoría</h2>
        <ul className="flex flex-wrap gap-2">
          {CATEGORIAS.map(({ id, nombre }) => (
            <li key={id}>
              <Link to={{ pathname: '/entrenamientos', search: `?categoria=${id}` }} className="btn btn-secundario">{nombre}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
