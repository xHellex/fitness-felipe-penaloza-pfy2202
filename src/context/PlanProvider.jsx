import { useEffect, useMemo, useReducer } from 'react'
import { AccionesPlan, EstadoPlan } from './contextosPlan.js'
import { cargarPlan, guardarPlan, planReducer } from './plan.js'

const relojDelSistema = () => new Date()

/**
 * Estado del plan con useReducer, leído de localStorage al empezar y guardado en cada cambio.
 * almacen y reloj se pueden reemplazar en las pruebas.
 */
export default function PlanProvider({ children, almacen, reloj = relojDelSistema }) {
  const [plan, despachar] = useReducer(planReducer, almacen, cargarPlan)

  useEffect(() => {
    guardarPlan(plan, almacen)
  }, [plan, almacen])

  const acciones = useMemo(
    () => ({
      agregar: (entrenamiento) => despachar({ tipo: 'agregar', entrenamiento }),
      quitar: (id) => despachar({ tipo: 'quitar', id }),
      registrar: (id) => despachar({ tipo: 'registrar', id, ahora: reloj() }),
      vaciar: () => despachar({ tipo: 'vaciar' }),
      reloj,
    }),
    [reloj],
  )

  return (
    <EstadoPlan value={plan}>
      <AccionesPlan value={acciones}>{children}</AccionesPlan>
    </EstadoPlan>
  )
}
