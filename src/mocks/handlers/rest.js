import { delay, http, HttpResponse } from 'msw'
import { MODO } from '../../config/entorno.js'
import { entrenamientos } from '../datos/entrenamientos.js'

// Demora realista en el navegador, para que se vean los estados de carga; en las pruebas no se espera
export const DEMORA = MODO === 'test' ? 0 : 500

/**
 * Modo demostración: ?simular=servidor | red | forma provoca cada falla desde la interfaz.
 * Devuelve la respuesta del escenario, o null si la petición es normal.
 */
function escenarioSimulado(request) {
  const escenario = new URL(request.url).searchParams.get('simular')
  if (escenario === 'servidor') {
    return HttpResponse.json({ mensaje: 'El servicio de entrenamientos no está disponible en este momento.' }, { status: 500 })
  }
  if (escenario === 'red') return HttpResponse.error()
  if (escenario === 'forma') return HttpResponse.json({ datos: 'inesperado' })
  return null
}

export const handlersRest = [
  // */api/…: acepta cualquier origen y ruta base (desarrollo, GitHub Pages y Node en las pruebas)
  http.get('*/api/entrenamientos', async ({ request }) => {
    await delay(DEMORA)
    const simulado = escenarioSimulado(request)
    if (simulado) return simulado

    const categoria = new URL(request.url).searchParams.get('categoria')
    return HttpResponse.json(categoria ? entrenamientos.filter((e) => e.categoria === categoria) : entrenamientos)
  }),

  http.get('*/api/entrenamientos/:id', async ({ request, params }) => {
    await delay(DEMORA)
    const simulado = escenarioSimulado(request)
    if (simulado) return simulado

    const encontrado = entrenamientos.find((e) => e.id === params.id)
    if (!encontrado) {
      return HttpResponse.json({ mensaje: 'Ese entrenamiento no existe o ya no está disponible.' }, { status: 404 })
    }
    return HttpResponse.json(encontrado)
  }),
]
