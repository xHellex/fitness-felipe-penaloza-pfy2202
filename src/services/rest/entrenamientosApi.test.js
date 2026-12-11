import { http, HttpResponse } from 'msw'
import { servidor } from '../../mocks/node.js'
import { permiteReintento } from '../mensajes.js'
import { listarEntrenamientos, obtenerEntrenamiento } from './entrenamientosApi.js'

/**
 * Anota la URL de cada petición a la lista y deja que responda el handler normal
 * (un resolver que no devuelve nada pasa la petición al siguiente handler).
 */
function anotarUrls() {
  const urls = []
  servidor.use(http.get('*/api/entrenamientos', ({ request }) => {
    urls.push(new URL(request.url))
  }))
  return urls
}

describe('listarEntrenamientos', () => {
  test('entrega la lista validada', async () => {
    const lista = await listarEntrenamientos()

    expect(lista.length).toBeGreaterThan(0)
    expect(lista[0]).toMatchObject({ id: expect.any(String), titulo: expect.any(String) })
  })

  test('envía la categoría como parámetro y omite los parámetros vacíos', async () => {
    const urls = anotarUrls()

    await listarEntrenamientos({ categoria: 'fuerza', simular: undefined })

    expect(urls).toHaveLength(1)
    expect(urls[0].pathname).toBe('/api/entrenamientos')
    expect(urls[0].search).toBe('?categoria=fuerza')
  })

  test('sin categoría pide la lista completa, sin parámetros', async () => {
    const urls = anotarUrls()

    await listarEntrenamientos({})

    expect(urls[0].search).toBe('')
  })

  test('una respuesta que no es una lista es un error de forma, sin Reintentar', async () => {
    const error = await listarEntrenamientos({ simular: 'forma' }).catch((e) => e)

    expect(error).toMatchObject({ tipo: 'respuesta' })
    expect(permiteReintento(error)).toBe(false)
  })

  // Un entrenamiento válido al que cada prueba le estropea un solo campo
  const valido = { id: 'x', titulo: 'Prueba', duracionMinutos: 30, categoria: 'cardio', nivel: 'principiante' }

  test('rechaza un entrenamiento sin título', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([{ ...valido, titulo: '' }])))

    await expect(listarEntrenamientos()).rejects.toMatchObject({ tipo: 'respuesta' })
  })

  test('rechaza una duración que no es un número de minutos', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([{ ...valido, duracionMinutos: '30' }])))

    await expect(listarEntrenamientos()).rejects.toMatchObject({ tipo: 'respuesta' })
  })

  test('acepta el entrenamiento cuando todos sus campos son válidos', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([valido])))

    expect(await listarEntrenamientos()).toEqual([valido])
  })

  test('una lista vacía es válida (categoría sin entrenamientos)', async () => {
    expect(await listarEntrenamientos({ categoria: 'natacion' })).toEqual([])
  })
})

describe('obtenerEntrenamiento', () => {
  test('entrega el entrenamiento validado', async () => {
    expect(await obtenerEntrenamiento('tabata-express')).toMatchObject({ id: 'tabata-express', categoria: 'hiit' })
  })

  test('un entrenamiento inexistente es no-encontrado, sin Reintentar', async () => {
    const error = await obtenerEntrenamiento('no-existe').catch((e) => e)

    expect(error).toMatchObject({ tipo: 'no-encontrado', status: 404 })
    expect(permiteReintento(error)).toBe(false)
  })

  test('codifica el id en la URL (una "/" no cambia la ruta)', async () => {
    const urls = []
    servidor.use(http.get('*/api/entrenamientos/:id', ({ request }) => {
      urls.push(new URL(request.url))
    }))

    await obtenerEntrenamiento('a/b').catch(() => undefined)

    expect(urls[0].pathname).toBe('/api/entrenamientos/a%2Fb')
  })

  test('rechaza un entrenamiento con la forma incorrecta', async () => {
    servidor.use(http.get('*/api/entrenamientos/:id', () => HttpResponse.json({ id: 'x' })))

    await expect(obtenerEntrenamiento('x')).rejects.toMatchObject({ tipo: 'respuesta' })
  })
})
