import { ErrorApi } from '../mensajes.js'
import { obtenerJSON } from './clienteRest.js'

/*
 * Entrenamientos (REST). Se valida la forma de cada respuesta antes de entregarla a la interfaz:
 * si el servidor cambia el contrato, se informa un error claro en vez de romper un componente.
 */

const esTexto = (valor) => typeof valor === 'string' && valor.length > 0
const esMinutos = (valor) => Number.isInteger(valor) && valor > 0

const esEntrenamiento = (e) => esTexto(e?.id) && esTexto(e.titulo) && esMinutos(e.duracionMinutos)
  && esTexto(e.categoria) && esTexto(e.nivel)

function validar(datos, esValido) {
  if (!esValido(datos)) throw new ErrorApi('respuesta')
  return datos
}

/** GET api/entrenamientos. La categoría se filtra en el servidor; simular activa el modo demostración. */
export async function listarEntrenamientos({ categoria, simular } = {}, signal) {
  const lista = await obtenerJSON('api/entrenamientos', { params: { categoria, simular }, signal })
  return validar(lista, (datos) => Array.isArray(datos) && datos.every(esEntrenamiento))
}

/** GET api/entrenamientos/:id: los datos de la lista de un entrenamiento (el encabezado del detalle). */
export async function obtenerEntrenamiento(id, { simular } = {}, signal) {
  const entrenamiento = await obtenerJSON(`api/entrenamientos/${encodeURIComponent(id)}`, { params: { simular }, signal })
  return validar(entrenamiento, esEntrenamiento)
}
