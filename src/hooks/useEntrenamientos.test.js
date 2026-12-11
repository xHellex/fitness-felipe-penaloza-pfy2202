import { renderHook, waitFor } from '@testing-library/react'
import { contarPeticiones } from '../../test/escuchas.js'
import { entrenamientos } from '../mocks/datos/entrenamientos.js'
import { permiteReintento } from '../services/mensajes.js'
import { useEntrenamiento } from './useEntrenamiento.js'
import { useEntrenamientos } from './useEntrenamientos.js'

const tabata = entrenamientos.find((e) => e.id === 'tabata-express')

describe('useEntrenamientos', () => {
  test('primera carga: cargando sin datos, y luego la lista completa con 1 petición', async () => {
    const peticiones = contarPeticiones()
    const { result } = renderHook(() => useEntrenamientos({}))
    expect(result.current).toMatchObject({ cargando: true, actualizando: false, datos: null })

    await waitFor(() => expect(result.current.datos).toHaveLength(entrenamientos.length))
    expect(peticiones.rest).toBe(1)
  })

  test('cambiar de categoría con la lista a la vista: actualizando con la lista anterior, y luego la filtrada', async () => {
    const peticiones = contarPeticiones()
    const { result, rerender } = renderHook((props) => useEntrenamientos(props), { initialProps: {} })
    await waitFor(() => expect(result.current.datos).toHaveLength(entrenamientos.length))

    rerender({ categoria: 'fuerza' })
    expect(result.current).toMatchObject({ cargando: false, actualizando: true })
    expect(result.current.datos).toHaveLength(entrenamientos.length)

    await waitFor(() => expect(result.current.actualizando).toBe(false))
    expect(result.current.datos.every((e) => e.categoria === 'fuerza')).toBe(true)
    expect(peticiones.rest).toBe(2)
  })

  test('un error 500 llega como error de servidor que permite reintentar', async () => {
    const { result } = renderHook(() => useEntrenamientos({ simular: 'servidor' }))

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'servidor', status: 500 }))
    expect(permiteReintento(result.current.error)).toBe(true)
  })
})

describe('useEntrenamiento (encabezado del detalle)', () => {
  test('por enlace directo, sin datos iniciales: pide el entrenamiento a la API (1 petición)', async () => {
    const peticiones = contarPeticiones()
    const { result } = renderHook(() => useEntrenamiento('tabata-express'))
    expect(result.current.cargando).toBe(true)

    await waitFor(() => expect(result.current.datos).toEqual(tabata))
    expect(peticiones.rest).toBe(1)
  })

  test('desde la lista: usa los datos de la tarjeta al instante, sin ninguna petición', async () => {
    const peticiones = contarPeticiones()
    const { result } = renderHook(() => useEntrenamiento('tabata-express', { inicial: tabata }))

    expect(result.current).toMatchObject({ cargando: false, actualizando: false, datos: tabata, error: null })
    await waitFor(() => expect(peticiones.rest).toBe(0))
  })

  test('datos iniciales de otro entrenamiento o incompletos no se usan: se pide a la API', async () => {
    const peticiones = contarPeticiones()
    const { result: otro } = renderHook(() => useEntrenamiento('tabata-express', { inicial: entrenamientos[0] }))
    const { result: incompleto } = renderHook(() => useEntrenamiento('tabata-express', { inicial: { id: 'tabata-express' } }))

    await waitFor(() => expect(otro.current.datos).toEqual(tabata))
    await waitFor(() => expect(incompleto.current.datos).toEqual(tabata))
    expect(peticiones.rest).toBe(2)
  })

  test('un entrenamiento inexistente es no-encontrado y no permite reintentar', async () => {
    const { result } = renderHook(() => useEntrenamiento('no-existe'))

    await waitFor(() => expect(result.current.error).toMatchObject({ tipo: 'no-encontrado', status: 404 }))
    expect(permiteReintento(result.current.error)).toBe(false)
  })
})
