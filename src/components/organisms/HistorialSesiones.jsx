import { formatearCalorias, formatearFecha, formatearMinutos } from '../../utils/formato.js'
import MensajeEstado from '../molecules/MensajeEstado.jsx'

const SIN_SESIONES = {
  titulo: 'Todavía no registras sesiones',
  detalle: 'Cuando completes un entrenamiento de tu plan, usa "Registrar sesión".',
}

/** Las sesiones registradas, la más reciente primero, con la fecha en hora de Chile. Solo props. */
export default function HistorialSesiones({ sesiones }) {
  if (sesiones.length === 0) return <MensajeEstado vacio textoVacio={SIN_SESIONES} />

  // Las fechas ISO en UTC se ordenan bien como texto
  const recientes = sesiones.toSorted((a, b) => b.fecha.localeCompare(a.fecha))

  return (
    <ol aria-label="Sesiones registradas" className="flex flex-col gap-2">
      {recientes.map((sesion) => (
        <li key={`${sesion.fecha}-${sesion.entrenamientoId}`} data-testid="fila-sesion" className="flex flex-wrap justify-between gap-x-4 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
          <span className="font-semibold">{sesion.titulo}</span>
          <span className="text-sm text-slate-600">
            <time dateTime={sesion.fecha}>{formatearFecha(sesion.fecha)}</time> · {formatearMinutos(sesion.minutos)} · {formatearCalorias(sesion.calorias)}
          </span>
        </li>
      ))}
    </ol>
  )
}
