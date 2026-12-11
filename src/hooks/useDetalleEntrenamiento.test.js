import { act, renderHook, waitFor } from '@testing-library/react'
import { graphql, HttpResponse } from 'msw'
import { envoltorioApollo } from '../../test/envoltorio.jsx'
import { contarPeticiones } from '../../test/escuchas.js'
import { servidor } from '../mocks/node.js'
import { permiteReintento } from '../services/mensajes.js'
import * as registro from '../utils/registro.js'
import { useDetalleEntrenamiento } from './useDetalleEntrenamiento.js'

const renderizar = (id, opciones) =>
  renderHook((props) => useDetalleEntrenamiento(props.id, props.opciones), {
    initialProps: { id, opciones },
    wrapper: envoltorioApollo(),
  })

const FORMA_INESPERADA = { data: { entrenamiento: { __typename: 'Entrenamiento', id: 'tren-superior', titulo: null } } }

/** Anota el encabezado x-simular de cada consulta y deja que responda el handler normal. */
function anotarEncabezados() {
  const encabezados = []
  servidor.use(graphql.query('DetalleEntrenamiento', ({ request }) => {
    encabezados.push(request.headers.get('x-simular'))
  }))
  return encabezados
}

/**
 * La siguiente consulta espera hasta que la prueba llame a la función devuelta. Sin esto, el mock
 * responde tan rápido que el estado intermedio (cargando o actualizando) no alcanza a verse.
 */
function retenerSiguienteConsulta() {
  let liberar
  const enEspera = new Promise((resolver) => {
    liberar = resolver
  })
  servidor.use(graphql.query('DetalleEntrenamiento', () => enEspera, { once: true }))
  // Al liberarla sin respuesta, la atiende el handler siguiente
  return () => liberar(undefined)
}

describe('useDetalleEntrenamiento', () => {
  test('primera carga: cargando sin detalle, y luego los ejercicios y las calorías', async () => {
    const { result } = renderizar('tren-superior')
    expect(result.current).toMatchObject({ cargando: true, actualizando: false, detalle: null, error: null })

    await waitFor(() => expect(result.current.detalle).not.toBeNull())
    expect(result.current).toMatchObject({ cargando: false, actualizando: false })
    expect(result.current.detalle.ejercicios.length).toBeGreaterThan(0)
    expect(result.current.detalle.caloriasTotales).toBeGreaterThan(0)
  })

  test('recargar con el detalle a la vista: actualizando con el detalle anterior, sin volver a cargando', async () => {
    const { result } = renderizar('tren-superior')
    await waitFor(() => expect(result.current.detalle).not.toBeNull())
    const anterior = result.current.detalle

    const liberar = retenerSiguienteConsulta()

    act(() => {
      result.current.recargar()
    })
    await waitFor(() => expect(result.current.actualizando).toBe(true))
    expect(result.current).toMatchObject({ cargando: false, detalle: anterior, error: null })

    liberar()
    await waitFor(() => expect(result.current.actualizando).toBe(false))
    expect(result.current.detalle.id).toBe('tren-superior')
  })

  test('volver a un detalle ya consultado responde desde la caché de Apollo, sin peticiones', async () => {
    const { result, rerender } = renderizar('tren-superior')
    await waitFor(() => expect(result.current.detalle).not.toBeNull())

    const peticiones = contarPeticiones()
    rerender({ id: 'tabata-express' })
    await waitFor(() => expect(result.current.detalle?.id).toBe('tabata-express'))
    rerender({ id: 'tren-superior' })

    expect(result.current).toMatchObject({ cargando: false, actualizando: false })
    expect(result.current.detalle.id).toBe('tren-superior')
    // Solo la de tabata-express: tren-superior ya estaba en la caché
    expect(peticiones.graphql).toBe(1)
  })

  test('sin modo demostración no envía el encabezado x-simular', async () => {
    const encabezados = anotarEncabezados()
    const { result } = renderizar('tren-superior')

    await waitFor(() => expect(result.current.detalle).not.toBeNull())
    expect(encabezados).toEqual([null])
  })

  test('un entrenamiento inexistente (entrenamiento: null) es no-encontrado, sin Reintentar', async () => {
    const { result } = renderizar('no-existe')

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'no-encontrado' }))
    expect(result.current.detalle).toBeNull()
    expect(permiteReintento(result.current.error)).toBe(false)
  })

  test('una respuesta con forma inesperada es un error de respuesta', async () => {
    servidor.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.json(FORMA_INESPERADA)))
    const { result } = renderizar('tren-superior')

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'respuesta' }))
  })

  test('al reintentar después de una respuesta con forma inesperada, el error se oculta mientras carga', async () => {
    servidor.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.json(FORMA_INESPERADA), { once: true }))
    const { result } = renderizar('tren-superior')
    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'respuesta' }))

    const liberar = retenerSiguienteConsulta()
    act(() => {
      result.current.recargar()
    })
    await waitFor(() => expect(result.current.cargando).toBe(true))
    expect(result.current.error).toBeNull()

    liberar()
    await waitFor(() => expect(result.current.detalle?.id).toBe('tren-superior'))
  })
})

describe('useDetalleEntrenamiento · modo demostración y reintento', () => {
  test('con simular=graphql envía el encabezado x-simular (llega al handler) y el error es de servidor con Reintentar', async () => {
    const encabezados = anotarEncabezados()
    const { result } = renderizar('tren-superior', { simular: 'graphql' })

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    expect(encabezados).toEqual(['graphql'])
    expect(result.current.error.message).toMatch(/no está disponible/)
    expect(permiteReintento(result.current.error)).toBe(true)
  })

  test('el primer error queda registrado con su ayuda técnica', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const { result } = renderizar('tren-superior', { simular: 'graphql' })

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    await waitFor(() => expect(espia).toHaveBeenCalledWith(expect.stringMatching(/GraphQL respondió con errors/), expect.anything()))
  })

  test('un Reintentar que vuelve a fallar queda registrado y no deja una promesa rechazada sin manejar', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const encabezados = anotarEncabezados()
    const { result } = renderizar('tren-superior', { simular: 'graphql' })
    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor' }))
    await waitFor(() => expect(espia).toHaveBeenCalled())
    espia.mockClear()

    const liberar = retenerSiguienteConsulta()

    // Como el botón Reintentar: se llama sin esperar la promesa, que nadie más va a manejar
    act(() => {
      result.current.recargar()
    })
    await waitFor(() => expect(result.current.cargando).toBe(true))
    expect(result.current.error).toBeNull()

    liberar()
    await waitFor(() => expect(espia).toHaveBeenCalledTimes(1))
    expect(result.current.error).toMatchObject({ tipo: 'servidor' })
    expect(encabezados).toEqual(['graphql', 'graphql'])
  })
})
