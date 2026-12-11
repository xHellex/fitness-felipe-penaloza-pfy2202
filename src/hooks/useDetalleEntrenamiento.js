import { useQuery } from '@apollo/client/react'
import { useEffect } from 'react'
import { interpretarDetalle } from '../services/graphql/detalle.js'
import { traducirErrorGraphql } from '../services/graphql/errores.js'
import { DETALLE_ENTRENAMIENTO } from '../services/graphql/operaciones.js'
import { registrarErrorApi } from '../services/mensajes.js'

/**
 * Ejercicios, repeticiones y calorías de un entrenamiento (GraphQL), con los mismos estados que
 * useRecursoRest: { detalle, error, cargando, actualizando, recargar }.
 */
export function useDetalleEntrenamiento(id, { simular } = {}) {
  const simularError = simular === 'graphql'
  const { data, loading, error, refetch } = useQuery(DETALLE_ENTRENAMIENTO, {
    variables: { id },
    // Modo demostración: el mock responde un error GraphQL al ver este encabezado.
    // network-only para que la caché no tape el error simulado con datos guardados.
    context: simularError ? { headers: { 'x-simular': 'graphql' } } : undefined,
    fetchPolicy: simularError ? 'network-only' : 'cache-first',
  })

  // Cada error nuevo (el primero y el de cada Reintentar que vuelve a fallar) queda registrado
  useEffect(() => {
    if (error) registrarErrorApi('Cargar el detalle del entrenamiento', traducirErrorGraphql(error))
  }, [error])

  let detalle = null
  let errorApi = error ? traducirErrorGraphql(error) : null
  if (!errorApi && data) {
    try {
      detalle = interpretarDetalle(data.entrenamiento)
    } catch (errorForma) {
      errorApi = errorForma
    }
  }

  return {
    detalle,
    error: loading ? null : errorApi,
    cargando: loading && !detalle,
    actualizando: loading && Boolean(detalle),
    // Apollo 4 ya maneja el rechazo de refetch (preventUnhandledRejection) y el error llega por `error`.
    // No se devuelve la promesa: nadie debe esperarla. Una prueba llama a Reintentar como un clic y falla si queda un rechazo sin manejar
    recargar: () => {
      refetch()
    },
  }
}
