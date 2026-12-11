import { TERMINOS_TECNICOS } from '../../../test/lenguaje.js'
import { CATEGORIAS, entrenamientos } from '../datos/entrenamientos.js'
import { DEMORA } from './rest.js'

const API = 'http://localhost/api/entrenamientos'

describe('GET /api/entrenamientos', () => {
  test('lista todos los entrenamientos con título, duración, categoría y nivel', async () => {
    const respuesta = await fetch(API)
    const lista = await respuesta.json()

    expect(respuesta.status).toBe(200)
    expect(lista).toHaveLength(entrenamientos.length)
    for (const item of lista) {
      expect(item).toEqual({
        id: expect.any(String),
        titulo: expect.any(String),
        duracionMinutos: expect.any(Number),
        categoria: expect.stringMatching(new RegExp(`^(${CATEGORIAS.join('|')})$`)),
        nivel: expect.any(String),
        resumen: expect.any(String),
      })
    }
  })

  test('filtra por categoría en el servidor', async () => {
    const lista = await (await fetch(`${API}?categoria=fuerza`)).json()

    expect(lista.length).toBeGreaterThan(0)
    expect(lista.every((item) => item.categoria === 'fuerza')).toBe(true)
  })

  test('una categoría válida sin entrenamientos responde una lista vacía', async () => {
    expect(await (await fetch(`${API}?categoria=natacion`)).json()).toEqual([])
  })

  test('simular=servidor responde 500 con un mensaje para la persona', async () => {
    const respuesta = await fetch(`${API}?simular=servidor`)
    const { mensaje } = await respuesta.json()

    expect(respuesta.status).toBe(500)
    expect(mensaje).not.toMatch(TERMINOS_TECNICOS)
  })

  test('simular=red hace fallar la conexión', async () => {
    await expect(fetch(`${API}?simular=red`)).rejects.toThrow()
  })

  test('simular=forma responde 200 con una forma inesperada', async () => {
    const respuesta = await fetch(`${API}?simular=forma`)

    expect(respuesta.status).toBe(200)
    expect(await respuesta.json()).toEqual({ datos: 'inesperado' })
  })
})

describe('GET /api/entrenamientos/:id', () => {
  test('entrega un entrenamiento por su id', async () => {
    const respuesta = await fetch(`${API}/tabata-express`)

    expect(respuesta.status).toBe(200)
    expect(await respuesta.json()).toEqual(entrenamientos.find((item) => item.id === 'tabata-express'))
  })

  test('entrega solo los campos de la lista, nunca los ejercicios ni las calorías (esos son de GraphQL)', async () => {
    for (const { id } of entrenamientos) {
      const item = await (await fetch(`${API}/${id}`)).json()

      expect(Object.keys(item).sort()).toEqual(['categoria', 'duracionMinutos', 'id', 'nivel', 'resumen', 'titulo'])
    }
  })

  test('responde 404 con un mensaje para la persona si no existe', async () => {
    const respuesta = await fetch(`${API}/no-existe`)
    const { mensaje } = await respuesta.json()

    expect(respuesta.status).toBe(404)
    expect(mensaje).toMatch(/no existe/)
    expect(mensaje).not.toMatch(TERMINOS_TECNICOS)
  })

  test('también acepta los escenarios simulados', async () => {
    expect((await fetch(`${API}/tabata-express?simular=servidor`)).status).toBe(500)
  })
})

describe('demora del mock', () => {
  test('responde sin demora en las pruebas y con demora en el navegador', async () => {
    expect(DEMORA).toBe(0)

    await jest.isolateModulesAsync(async () => {
      jest.doMock('../../config/entorno.js', () => ({ MODO: 'development' }))
      const enNavegador = await import('./rest.js')
      expect(enNavegador.DEMORA).toBeGreaterThan(0)
    })
  })
})
