import { Link } from 'react-router'
import { formatearCalorias, formatearMinutos } from '../../utils/formato.js'
import BotonAccion from '../molecules/BotonAccion.jsx'

/** Los entrenamientos del plan, cada uno con "Registrar sesión" y "Quitar del plan". Solo props. */
export default function PlanSemanal({ entrenamientos, onRegistrar, onQuitar }) {
  return (
    <ul aria-label="Entrenamientos del plan" className="flex flex-col gap-3">
      {entrenamientos.map((entrenamiento) => (
        <li key={entrenamiento.id} data-testid="fila-plan" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <div>
            <h3 className="text-lg font-bold">
              <Link to={`/entrenamientos/${encodeURIComponent(entrenamiento.id)}`} className="no-underline hover:text-pulso-700">{entrenamiento.titulo}</Link>
            </h3>
            <p className="text-sm text-slate-600">
              {formatearMinutos(entrenamiento.duracionMinutos)} · {formatearCalorias(entrenamiento.caloriasTotales)}
            </p>
          </div>
          <div className="flex gap-2">
            <BotonAccion accion="registrar" nombre={entrenamiento.titulo} onClick={() => onRegistrar(entrenamiento)} />
            <BotonAccion accion="quitar" nombre={entrenamiento.titulo} onClick={() => onQuitar(entrenamiento)} />
          </div>
        </li>
      ))}
    </ul>
  )
}
