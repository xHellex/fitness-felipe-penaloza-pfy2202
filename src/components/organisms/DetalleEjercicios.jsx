import { contar, formatearCalorias } from '../../utils/formato.js'
import Esqueleto from '../atoms/Esqueleto.jsx'
import Icono from '../atoms/Icono.jsx'
import FilaEjercicio from '../molecules/FilaEjercicio.jsx'
import MensajeEstado from '../molecules/MensajeEstado.jsx'

const SIN_EJERCICIOS = {
  titulo: 'Este entrenamiento aún no tiene ejercicios',
  detalle: 'Estamos preparando la rutina. Mientras tanto, revisa los otros entrenamientos.',
}

/** Descripción, equipamiento, total de calorías y los ejercicios de un entrenamiento (datos de GraphQL). */
export default function DetalleEjercicios({ detalle, children }) {
  const { descripcion, equipamiento, caloriasTotales, ejercicios } = detalle

  return (
    <div className="flex flex-col gap-5">
      <p className="text-lg text-slate-700">{descripcion}</p>
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <dt className="text-sm text-slate-600">Calorías estimadas</dt>
          <dd className="flex items-center gap-1.5 text-2xl font-bold text-pulso-900">
            <Icono nombre="fuego" /> {formatearCalorias(caloriasTotales)}
          </dd>
        </div>
        <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <dt className="text-sm text-slate-600">Ejercicios</dt>
          <dd className="text-2xl font-bold text-slate-900">{ejercicios.length}</dd>
        </div>
        <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <dt className="text-sm text-slate-600">Equipamiento</dt>
          <dd className="font-semibold text-slate-900">{equipamiento.length > 0 ? equipamiento.join(', ') : 'No necesitas nada'}</dd>
        </div>
      </dl>
      {ejercicios.length === 0 ? (
        <MensajeEstado vacio textoVacio={SIN_EJERCICIOS}>{children}</MensajeEstado>
      ) : (
        <ol aria-label={`Ejercicios (${contar(ejercicios.length, 'ejercicio', 'ejercicios')})`} className="flex flex-col gap-3">
          {ejercicios.map((ejercicio) => <FilaEjercicio key={ejercicio.id} ejercicio={ejercicio} />)}
        </ol>
      )}
    </div>
  )
}

/** Lo que ocupan los ejercicios mientras cargan por primera vez. */
export function EsqueletoEjercicios() {
  return (
    <div className="flex flex-col gap-3">
      <Esqueleto className="h-6 w-3/4" />
      {Array.from({ length: 4 }, (_, indice) => <Esqueleto key={indice} className="h-20 w-full rounded-xl" />)}
    </div>
  )
}
