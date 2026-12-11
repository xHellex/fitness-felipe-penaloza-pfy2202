import { ErrorApi } from '../mensajes.js'
import { esEnteroNoNegativo, esEnteroPositivo, esTexto } from '../validacion.js'

// Exactamente uno de los dos: el ejercicio es por repeticiones o por tiempo, nunca ambos ni ninguno
const tieneRepeticionesOTiempo = ({ repeticiones, duracionSegundos }) =>
  (esEnteroPositivo(repeticiones) && duracionSegundos === null)
  || (repeticiones === null && esEnteroPositivo(duracionSegundos))

const esEjercicio = (e) => esTexto(e?.id) && esTexto(e.nombre) && esEnteroPositivo(e.series)
  && tieneRepeticionesOTiempo(e) && esEnteroNoNegativo(e.descansoSegundos) && esEnteroNoNegativo(e.calorias)
  && Array.isArray(e.musculos)

const sumaCalorias = (ejercicios) => ejercicios.reduce((suma, ejercicio) => suma + ejercicio.calorias, 0)

const esDetalle = (d) => esTexto(d?.id) && esTexto(d.titulo) && esTexto(d.descripcion)
  && Array.isArray(d.equipamiento) && Array.isArray(d.ejercicios) && d.ejercicios.every(esEjercicio)
  && d.caloriasTotales === sumaCalorias(d.ejercicios)

/**
 * Valida el campo entrenamiento de la respuesta GraphQL antes de entregarlo a la interfaz.
 * null significa que no existe: GraphQL responde 200 igual, sin un status 404.
 */
export function interpretarDetalle(entrenamiento) {
  if (entrenamiento === null) throw new ErrorApi('no-encontrado')
  if (!esDetalle(entrenamiento)) throw new ErrorApi('respuesta')
  return entrenamiento
}
