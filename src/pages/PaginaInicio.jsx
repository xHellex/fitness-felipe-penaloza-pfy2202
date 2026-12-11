import { Link } from 'react-router'
import ResumenProgreso from '../components/molecules/ResumenProgreso.jsx'
import { useAccionesPlan, usePlan } from '../context/contextosPlan.js'
import { progresoSemanal } from '../context/plan.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { CATEGORIAS } from '../utils/catalogo.js'

/** Inicio: qué es Pulso, el progreso de la semana (si hay plan) y los accesos a la lista, completa o por categoría. */
export default function PaginaInicio() {
  const plan = usePlan()
  const { reloj } = useAccionesPlan()
  const hayPlan = plan.entrenamientos.length > 0 || plan.sesiones.length > 0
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
      {hayPlan && (
        <div className="flex flex-col gap-3">
          <ResumenProgreso progreso={progresoSemanal(plan.sesiones, reloj())} />
          <Link to="/mi-plan" className="btn btn-secundario self-start">Ir a Mi plan</Link>
        </div>
      )}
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
