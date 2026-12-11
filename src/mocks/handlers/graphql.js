import { delay, graphql, HttpResponse } from 'msw'
import { detalles } from '../datos/detalles.js'
import { entrenamientos } from '../datos/entrenamientos.js'
import { DEMORA } from './rest.js'

// Acepta /graphql en cualquier origen y ruta base (desarrollo, GitHub Pages y Node en las pruebas)
const api = graphql.link(/\/graphql$/)

/** El detalle de GraphQL: título y categoría de la lista, más la descripción y los ejercicios. null si no existe. */
function detalleDe(id) {
  const entrenamiento = entrenamientos.find((e) => e.id === id)
  if (!entrenamiento) return null

  const { descripcion, equipamiento, ejercicios } = detalles[id]
  // __typename e id únicos en cada objeto: Apollo normaliza su caché por __typename + id
  const conId = ejercicios.map((ejercicio, indice) => ({ __typename: 'Ejercicio', id: `${id}-${indice + 1}`, ...ejercicio }))
  return {
    __typename: 'Entrenamiento',
    id,
    titulo: entrenamiento.titulo,
    categoria: entrenamiento.categoria,
    descripcion,
    equipamiento,
    caloriasTotales: conId.reduce((suma, ejercicio) => suma + ejercicio.calorias, 0),
    ejercicios: conId,
  }
}

export const handlersGraphql = [
  api.query('DetalleEntrenamiento', async ({ variables, request }) => {
    await delay(DEMORA)

    // Modo demostración: la app envía el encabezado x-simular cuando la página tiene ?simular=graphql
    if (request.headers.get('x-simular') === 'graphql') {
      return HttpResponse.json({
        errors: [{ message: 'El detalle de los ejercicios no está disponible en este momento.', extensions: { code: 'SERVICIO_NO_DISPONIBLE' } }],
      })
    }

    return HttpResponse.json({ data: { entrenamiento: detalleDe(variables.id) } })
  }),
]
