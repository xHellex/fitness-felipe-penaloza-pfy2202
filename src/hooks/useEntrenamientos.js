import { listarEntrenamientos } from '../services/rest/entrenamientosApi.js'
import { useRecursoRest } from './useRecursoRest.js'

/** Lista de entrenamientos (REST), filtrada por categoría en el servidor. Al cambiar de categoría se ve la lista anterior. */
export function useEntrenamientos({ categoria, simular }) {
  return useRecursoRest(
    `entrenamientos:${categoria ?? ''}:${simular ?? ''}`,
    (signal) => listarEntrenamientos({ categoria, simular }, signal),
    { conservarDatos: true },
  )
}
