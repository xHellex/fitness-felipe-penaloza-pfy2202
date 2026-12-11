import { act, renderHook, waitFor } from '@testing-library/react'
import { ErrorApi } from '../services/mensajes.js'
import * as registro from '../utils/registro.js'
import { useRecursoRest } from './useRecursoRest.js'

/** Promesa que la prueba resuelve o rechaza cuando quiere. */
function diferida() {
  let resolver
  let rechazar
  const promesa = new Promise((res, rej) => {
    resolver = res
    rechazar = rej
  })
  return { promesa, resolver, rechazar }
}

describe('useRecursoRest · cargando (primera vez, sin datos)', () => {
  test('muestra cargando sin datos y pasa a los datos cuando la carga termina', async () => {
    const carga = diferida()
    const { result } = renderHook(() => useRecursoRest('entrenamientos', () => carga.promesa))

    expect(result.current).toMatchObject({ cargando: true, actualizando: false, datos: null, error: null })

    await act(async () => carga.resolver(['carrera-suave']))
    expect(result.current).toMatchObject({ cargando: false, actualizando: false, datos: ['carrera-suave'], error: null })
  })

  test('al cambiar de clave sin conservarDatos no muestra los datos del recurso anterior', async () => {
    const cargar = jest.fn().mockResolvedValueOnce({ id: 'tabata-express' }).mockReturnValueOnce(diferida().promesa)
    const { result, rerender } = renderHook(({ clave }) => useRecursoRest(clave, cargar), {
      initialProps: { clave: 'entrenamiento:tabata-express' },
    })
    await waitFor(() => expect(result.current.datos).toEqual({ id: 'tabata-express' }))

    rerender({ clave: 'entrenamiento:carrera-suave' })
    expect(result.current).toMatchObject({ cargando: true, actualizando: false, datos: null })
  })

  test('sin conservarDatos, si la nueva clave falla queda solo el error, sin los datos del recurso anterior', async () => {
    const nueva = diferida()
    const cargar = jest.fn().mockResolvedValueOnce({ id: 'tabata-express' }).mockReturnValueOnce(nueva.promesa)
    const { result, rerender } = renderHook(({ clave }) => useRecursoRest(clave, cargar), {
      initialProps: { clave: 'entrenamiento:tabata-express' },
    })
    await waitFor(() => expect(result.current.datos).toEqual({ id: 'tabata-express' }))

    rerender({ clave: 'entrenamiento:carrera-suave' })
    await act(async () => nueva.rechazar(new ErrorApi('servidor')))
    expect(result.current).toMatchObject({ datos: null, error: expect.objectContaining({ tipo: 'servidor' }) })
  })
})

describe('useRecursoRest · actualizando (con datos previos visibles)', () => {
  test('recargar() muestra actualizando con los datos anteriores, y los conserva si la recarga falla', async () => {
    const cargar = jest.fn().mockResolvedValueOnce(['carrera-suave'])
    const { result } = renderHook(() => useRecursoRest('entrenamientos', cargar))
    await waitFor(() => expect(result.current.datos).toEqual(['carrera-suave']))

    const recarga = diferida()
    cargar.mockReturnValueOnce(recarga.promesa)
    act(() => result.current.recargar())
    expect(result.current).toMatchObject({ cargando: false, actualizando: true, datos: ['carrera-suave'], error: null })

    const fallo = new ErrorApi('servidor')
    await act(async () => recarga.rechazar(fallo))
    expect(result.current).toMatchObject({ cargando: false, actualizando: false, datos: ['carrera-suave'], error: fallo })
    expect(cargar).toHaveBeenCalledTimes(2)
  })

  test('con conservarDatos, al cambiar de clave muestra actualizando con los datos anteriores hasta que llegan los nuevos', async () => {
    const nueva = diferida()
    const cargar = jest.fn().mockResolvedValueOnce(['todas']).mockReturnValueOnce(nueva.promesa)
    const { result, rerender } = renderHook(({ clave }) => useRecursoRest(clave, cargar, { conservarDatos: true }), {
      initialProps: { clave: 'entrenamientos:' },
    })
    await waitFor(() => expect(result.current.datos).toEqual(['todas']))

    rerender({ clave: 'entrenamientos:fuerza' })
    expect(result.current).toMatchObject({ cargando: false, actualizando: true, datos: ['todas'] })

    await act(async () => nueva.resolver(['fuerza']))
    expect(result.current).toMatchObject({ cargando: false, actualizando: false, datos: ['fuerza'] })
  })

  test('con conservarDatos, si la nueva clave falla conserva los datos anteriores junto al error', async () => {
    const nueva = diferida()
    const cargar = jest.fn().mockResolvedValueOnce(['todas']).mockReturnValueOnce(nueva.promesa)
    const { result, rerender } = renderHook(({ clave }) => useRecursoRest(clave, cargar, { conservarDatos: true }), {
      initialProps: { clave: 'entrenamientos:' },
    })
    await waitFor(() => expect(result.current.datos).toEqual(['todas']))

    rerender({ clave: 'entrenamientos:fuerza' })
    await act(async () => nueva.rechazar(new ErrorApi('red')))
    expect(result.current).toMatchObject({ actualizando: false, datos: ['todas'], error: expect.objectContaining({ tipo: 'red' }) })
  })
})

describe('useRecursoRest · cancelación, registro y clave nula', () => {
  test('al desmontar cancela la petición pendiente, y la cancelación no se registra como fallo', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    let senal
    const cargar = jest.fn((signal) => {
      senal = signal
      return new Promise((_, rechazar) => {
        signal.addEventListener('abort', () => rechazar(new DOMException('Cancelada', 'AbortError')))
      })
    })
    const { unmount } = renderHook(() => useRecursoRest('entrenamientos', cargar))

    expect(senal.aborted).toBe(false)
    unmount()
    expect(senal.aborted).toBe(true)
    // Deja correr el rechazo por la cancelación antes de revisar el registro
    await new Promise((resolver) => setTimeout(resolver, 0))
    expect(espia).not.toHaveBeenCalled()
  })

  test('un fallo queda registrado con su ayuda técnica', async () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    const fallo = new ErrorApi('servidor')
    const { result } = renderHook(() => useRecursoRest('entrenamientos', () => Promise.reject(fallo)))

    await waitFor(() => expect(result.current.error).toBe(fallo))
    expect(espia).toHaveBeenCalledWith(expect.stringMatching(/entrenamientos: La API respondió 5xx/), fallo)
  })

  test('con clave null no pide nada y no queda cargando', () => {
    const cargar = jest.fn()
    const { result } = renderHook(() => useRecursoRest(null, cargar))

    expect(cargar).not.toHaveBeenCalled()
    expect(result.current).toMatchObject({ cargando: false, actualizando: false, datos: null, error: null })
  })
})
