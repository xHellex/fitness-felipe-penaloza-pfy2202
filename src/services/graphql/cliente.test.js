import { http, HttpResponse } from 'msw'
import { servidor } from '../../mocks/node.js'
import { crearClienteApollo } from './cliente.js'
import { DETALLE_ENTRENAMIENTO } from './operaciones.js'

const consulta = { query: DETALLE_ENTRENAMIENTO, variables: { id: 'tabata-express' } }

describe('crearClienteApollo', () => {
  test('crea un cliente nuevo con su propia caché cada vez que se llama', () => {
    const uno = crearClienteApollo()
    const otro = crearClienteApollo()

    expect(uno).not.toBe(otro)
    expect(uno.cache).not.toBe(otro.cache)
  })

  test('consulta el detalle en la URL de la API (respondida por MSW)', async () => {
    const { data } = await crearClienteApollo().query(consulta)
    expect(data.entrenamiento).toMatchObject({ id: 'tabata-express', titulo: 'Tabata express' })
  })

  test('por qué un cliente nuevo por prueba: un cliente usado responde desde su caché, sin pedir nada', async () => {
    const usado = crearClienteApollo()
    await usado.query(consulta)

    // Desde aquí el servicio falla y se cuentan las peticiones
    let peticiones = 0
    servidor.use(http.post('*/graphql', () => {
      peticiones += 1
      return HttpResponse.error()
    }))

    const { data } = await usado.query(consulta)
    expect(data.entrenamiento.id).toBe('tabata-express')
    expect(peticiones).toBe(0)

    await expect(crearClienteApollo().query(consulta)).rejects.toThrow()
    expect(peticiones).toBe(1)
  })
})
