import { act, render, renderHook, screen } from '@testing-library/react'
import { useAccionesPlan, usePlan } from './contextosPlan.js'
import PlanProvider from './PlanProvider.jsx'

describe('PlanProvider', () => {
  test('estado y acciones van en contextos separados: quien solo usa las acciones no se vuelve a pintar al cambiar el plan', () => {
    let pintadas = 0
    let acciones
    function SoloAcciones() {
      acciones = useAccionesPlan()
      pintadas += 1
      return null
    }
    function Contador() {
      return <p>{usePlan().entrenamientos.length} en el plan</p>
    }
    render(<PlanProvider><SoloAcciones /><Contador /></PlanProvider>)

    act(() => acciones.agregar({ id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }))
    expect(screen.getByText('1 en el plan')).toBeInTheDocument()
    expect(pintadas).toBe(1)
  })

  test('registrar usa el reloj recibido, y el reloj llega a las páginas para calcular el progreso', () => {
    const reloj = () => new Date('2026-12-09T15:00:00Z')
    const { result } = renderHook(() => ({ plan: usePlan(), acciones: useAccionesPlan() }), {
      wrapper: ({ children }) => <PlanProvider reloj={reloj}>{children}</PlanProvider>,
    })

    act(() => result.current.acciones.agregar({ id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }))
    act(() => result.current.acciones.registrar('tabata-express'))
    expect(result.current.plan.sesiones[0].fecha).toBe('2026-12-09T15:00:00.000Z')
    expect(result.current.acciones.reloj).toBe(reloj)
  })

  test('sin reloj indicado, registrar usa la hora del sistema', () => {
    const { result } = renderHook(() => ({ plan: usePlan(), acciones: useAccionesPlan() }), { wrapper: PlanProvider })
    const antes = Date.now()

    act(() => result.current.acciones.agregar({ id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }))
    act(() => result.current.acciones.registrar('tabata-express'))
    const fecha = Date.parse(result.current.plan.sesiones[0].fecha)
    expect(fecha).toBeGreaterThanOrEqual(antes)
    expect(fecha).toBeLessThanOrEqual(Date.now())
  })

  test.each([['usePlan', usePlan], ['useAccionesPlan', useAccionesPlan]])('%s fuera de PlanProvider es un error del programa', (nombre, hook) => {
    // React también escribe el error en la consola: se calla solo en esta prueba
    jest.spyOn(console, 'error').mockImplementation(jest.fn())
    expect(() => renderHook(() => hook())).toThrow(`${nombre} necesita un <PlanProvider> más arriba`)
  })
})
