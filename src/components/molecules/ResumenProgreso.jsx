import { useId } from 'react'
import { formatearCalorias, formatearMinutos, formatearSemana } from '../../utils/formato.js'

/** Progreso de la semana (de lunes a domingo): sesiones, minutos y calorías. progreso: de progresoSemanal. */
export default function ResumenProgreso({ progreso }) {
  const idTitulo = useId()
  const datos = [
    ['Sesiones', progreso.sesiones],
    ['Minutos', formatearMinutos(progreso.minutos)],
    ['Calorías', formatearCalorias(progreso.calorias)],
  ]

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-3">
      <div>
        <h2 id={idTitulo} className="text-2xl font-bold">Esta semana</h2>
        <p className="text-sm text-slate-600">Semana {formatearSemana(progreso.semana)}</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {datos.map(([termino, valor]) => (
          <div key={termino} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
            <dt className="text-sm text-slate-600">{termino}</dt>
            <dd className="text-2xl font-bold text-pulso-900">{valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
