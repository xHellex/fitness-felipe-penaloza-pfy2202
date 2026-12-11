import { contar, formatearCalorias, formatearSegundos } from '../../utils/formato.js'
import Insignia from '../atoms/Insignia.jsx'

/**
 * Las series del ejercicio en los dos formatos: "3 × 12" (por repeticiones) o "3 × 45 s" (por tiempo).
 * El "×" se lee raro en voz alta: los lectores de pantalla reciben la frase completa.
 */
function Series({ series, repeticiones, duracionSegundos }) {
  const porTiempo = repeticiones === null
  const cantidad = porTiempo ? formatearSegundos(duracionSegundos) : repeticiones
  const frase = porTiempo
    ? `${contar(series, 'serie', 'series')} de ${formatearSegundos(duracionSegundos)}`
    : `${contar(series, 'serie', 'series')} de ${contar(repeticiones, 'repetición', 'repeticiones')}`

  return (
    <p className="text-xl font-bold text-pulso-900">
      <span aria-hidden="true">{series} × {cantidad}</span>
      <span className="sr-only">{frase}</span>
    </p>
  )
}

/** Un ejercicio del detalle: nombre, series, descanso, calorías y músculos. */
export default function FilaEjercicio({ ejercicio }) {
  const { nombre, descansoSegundos, calorias, musculos } = ejercicio

  return (
    <li data-testid="fila-ejercicio" className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-slate-900">{nombre}</h3>
        <ul aria-label={`Músculos que trabaja ${nombre}`} className="flex flex-wrap gap-1.5">
          {musculos.map((musculo) => (
            <li key={musculo}><Insignia>{musculo}</Insignia></li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 sm:flex-col sm:items-end">
        <Series {...ejercicio} />
        <p className="text-sm text-slate-600">
          {descansoSegundos > 0 ? `Descanso ${formatearSegundos(descansoSegundos)}` : 'Sin descanso'} · {formatearCalorias(calorias)}
        </p>
      </div>
    </li>
  )
}
