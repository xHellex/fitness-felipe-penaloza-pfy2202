import { createContext, useContext } from 'react'

/**
 * El plan va en dos contextos (lección F2 de S3): quien solo usa las acciones (un botón "Agregar al
 * plan") no se vuelve a pintar cada vez que cambia el plan.
 */
export const EstadoPlan = createContext(null)
export const AccionesPlan = createContext(null)

function useContextoPlan(contexto, nombre) {
  const valor = useContext(contexto)
  if (valor === null) throw new Error(`${nombre} necesita un <PlanProvider> más arriba`)
  return valor
}

/** El plan: { version, entrenamientos, sesiones }. */
export const usePlan = () => useContextoPlan(EstadoPlan, 'usePlan')

/** { agregar, quitar, registrar, vaciar, reloj }. reloj da la fecha y hora de ahora (fija en las pruebas). */
export const useAccionesPlan = () => useContextoPlan(AccionesPlan, 'useAccionesPlan')
