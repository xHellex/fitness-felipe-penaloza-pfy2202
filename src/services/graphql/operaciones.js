import { gql } from '@apollo/client'

/** Detalle de un entrenamiento: ejercicios, series, repeticiones o tiempo, y calorías, en una sola petición. */
export const DETALLE_ENTRENAMIENTO = gql`
  query DetalleEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      titulo
      categoria
      descripcion
      equipamiento
      caloriasTotales
      ejercicios {
        id
        nombre
        series
        repeticiones
        duracionSegundos
        descansoSegundos
        calorias
        musculos
      }
    }
  }
`
