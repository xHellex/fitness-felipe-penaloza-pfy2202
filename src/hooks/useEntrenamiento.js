import { esEntrenamiento, obtenerEntrenamiento } from '../services/rest/entrenamientosApi.js'
import { useRecursoRest } from './useRecursoRest.js'

/**
 * Encabezado del detalle (REST): título, duración y categoría.
 * Desde la lista, la página pasa los datos de la tarjeta (location.state) en inicial y no se pide nada.
 * Por enlace directo o al recargar no hay inicial, y se pide api/entrenamientos/:id.
 */
export function useEntrenamiento(id, { simular, inicial } = {}) {
  // El location.state puede venir de otra visita o de una versión anterior: solo se usa si es de este id y está completo
  const desdeLista = inicial?.id === id && esEntrenamiento(inicial)
  const recurso = useRecursoRest(
    desdeLista ? null : `entrenamiento:${id}:${simular ?? ''}`,
    (signal) => obtenerEntrenamiento(id, { simular }, signal),
  )
  return desdeLista ? { ...recurso, datos: inicial } : recurso
}
