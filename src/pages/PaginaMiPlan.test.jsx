import { screen, within } from '@testing-library/react'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'
import { CLAVE_PLAN, VERSION_PLAN } from '../context/plan.js'

// Miércoles 9 de diciembre de 2026, 12:00 en Chile: la semana va del lunes 7 al domingo 13
const reloj = () => new Date('2026-12-09T15:00:00Z')

const tabata = { id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }
const carrera = { id: 'carrera-suave', titulo: 'Carrera suave', duracionMinutos: 30, caloriasTotales: 250 }
const sesion = (entrenamiento, fecha) => ({
  entrenamientoId: entrenamiento.id, titulo: entrenamiento.titulo, minutos: entrenamiento.duracionMinutos, calorias: entrenamiento.caloriasTotales, fecha,
})
const guardar = (plan) => localStorage.setItem(CLAVE_PLAN, JSON.stringify({ version: VERSION_PLAN, entrenamientos: [], sesiones: [], ...plan }))

const progreso = () => within(screen.getByRole('region', { name: 'Esta semana' })).getAllByRole('definition').map((valor) => valor.textContent)
const enlaceMiPlan = () => screen.getByRole('link', { name: /^Mi plan/ })

describe('Mi plan: flujo completo', () => {
  test('agregar desde el detalle → registrar una sesión → ver el progreso → recargar', async () => {
    const { usuario, unmount } = renderizarApp('/entrenamientos/tabata-express', { reloj })

    await usuario.click(await screen.findByRole('button', { name: 'Agregar al plan: Tabata express' }))
    expect(screen.getByRole('button', { name: 'En tu plan: Tabata express' })).toBeDisabled()
    expect(screen.getByText('Agregaste Tabata express a tu plan.')).toBeInTheDocument()
    expect(enlaceMiPlan()).toHaveTextContent('1 en el plan')

    await usuario.click(enlaceMiPlan())
    expect(ubicacionActual()).toBe('/mi-plan')
    expect(screen.getByRole('heading', { level: 1, name: 'Mi plan' })).toHaveFocus()
    expect(progreso()).toEqual(['0', '0 min', '0 kcal'])

    await usuario.click(screen.getByRole('button', { name: 'Registrar sesión: Tabata express' }))
    expect(screen.getByRole('status')).toHaveTextContent('Registraste una sesión de Tabata express.')
    expect(progreso()).toEqual(['1', '20 min', '115 kcal'])
    const [fila] = screen.getAllByTestId('fila-sesion')
    expect(fila).toHaveTextContent('Tabata express')
    expect(fila).toHaveTextContent('miércoles 9 de diciembre, 12:00')

    // Recargar: la app se monta de nuevo y lee el plan de localStorage
    unmount()
    renderizarApp('/mi-plan', { reloj })
    expect(within(screen.getByTestId('fila-plan')).getByRole('link', { name: 'Tabata express' })).toBeInTheDocument()
    expect(screen.getAllByTestId('fila-sesion')).toHaveLength(1)
    expect(progreso()).toEqual(['1', '20 min', '115 kcal'])
  })

  test('el detalle muestra "En tu plan" si el entrenamiento ya está en el plan', async () => {
    guardar({ entrenamientos: [tabata] })
    renderizarApp('/entrenamientos/tabata-express', { reloj })

    expect(await screen.findByRole('button', { name: 'En tu plan: Tabata express' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: /^Agregar al plan/ })).not.toBeInTheDocument()
  })

  test('sin las calorías (los ejercicios fallaron) el detalle no ofrece agregar al plan', async () => {
    renderizarApp('/entrenamientos/tabata-express?simular=graphql', { reloj })

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Agregar al plan/ })).not.toBeInTheDocument()
  })
})

describe('Mi plan: estados y acciones', () => {
  test('sin entrenamientos: el plan vacío con un enlace a la lista, el progreso en cero y sin "Vaciar plan"', async () => {
    const { usuario } = renderizarApp('/mi-plan', { reloj })

    expect(screen.getByText('Tu plan está vacío')).toBeInTheDocument()
    expect(progreso()).toEqual(['0', '0 min', '0 kcal'])
    expect(screen.queryByRole('button', { name: 'Vaciar plan' })).not.toBeInTheDocument()
    expect(document.title).toBe('Mi plan · Pulso')

    await usuario.click(screen.getByRole('link', { name: 'Ver entrenamientos' }))
    expect(ubicacionActual()).toBe('/entrenamientos')
  })

  test('el progreso cuenta solo la semana de lunes a domingo en hora de Chile', () => {
    guardar({
      sesiones: [
        sesion(tabata, '2026-12-07T02:59:59.000Z'), // Domingo 6, 23:59:59 en Chile: semana anterior
        sesion(tabata, '2026-12-07T03:00:00.000Z'), // Lunes 7, 00:00
        sesion(carrera, '2026-12-14T02:59:59.000Z'), // Domingo 13, 23:59:59
        sesion(carrera, '2026-12-14T03:00:00.000Z'), // Lunes 14: semana siguiente
      ],
    })
    renderizarApp('/mi-plan', { reloj })

    expect(screen.getByRole('region', { name: 'Esta semana' })).toHaveTextContent('del lunes 7 al domingo 13 de diciembre')
    expect(progreso()).toEqual(['2', '50 min', '365 kcal'])
    expect(screen.getAllByTestId('fila-sesion')).toHaveLength(4)
  })

  test('la semana del progreso sale del reloj de la app, no de la fecha del equipo', () => {
    // Una semana que no es la de hoy: si la página leyera la fecha del equipo, el progreso quedaría en cero
    guardar({ sesiones: [sesion(tabata, '2030-01-08T12:00:00.000Z')] })
    renderizarApp('/mi-plan', { reloj: () => new Date('2030-01-09T15:00:00Z') })

    expect(screen.getByRole('region', { name: 'Esta semana' })).toHaveTextContent('del lunes 7 al domingo 13 de enero')
    expect(progreso()).toEqual(['1', '20 min', '115 kcal'])
  })

  test('quitar un entrenamiento: su sesión sigue en el historial y en el progreso, y el foco va a la lista', async () => {
    guardar({ entrenamientos: [tabata, carrera], sesiones: [sesion(tabata, '2026-12-08T12:00:00.000Z')] })
    const { usuario } = renderizarApp('/mi-plan', { reloj })

    await usuario.click(screen.getByRole('button', { name: 'Quitar del plan: Tabata express' }))
    expect(screen.getAllByTestId('fila-plan')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Quitaste Tabata express de tu plan.')
    expect(screen.getByRole('heading', { level: 2, name: 'Entrenamientos del plan' })).toHaveFocus()
    expect(screen.getAllByTestId('fila-sesion')).toHaveLength(1)
    expect(progreso()).toEqual(['1', '20 min', '115 kcal'])
    expect(enlaceMiPlan()).toHaveTextContent('1 en el plan')
  })

  test('vaciar el plan pide confirmación: Cancelar no cambia nada; confirmar quita los entrenamientos y conserva el historial', async () => {
    guardar({ entrenamientos: [tabata, carrera], sesiones: [sesion(tabata, '2026-12-08T12:00:00.000Z')] })
    const { usuario } = renderizarApp('/mi-plan', { reloj })

    await usuario.click(screen.getByRole('button', { name: 'Vaciar plan' }))
    const dialogo = screen.getByRole('dialog', { name: '¿Vaciar tu plan?' })
    expect(dialogo).toHaveAccessibleDescription('Se quitarán los 2 entrenamientos de tu plan. Tu historial de sesiones se conserva.')
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByTestId('fila-plan')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Vaciar plan' })).toHaveFocus()

    await usuario.click(screen.getByRole('button', { name: 'Vaciar plan' }))
    await usuario.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Vaciar plan' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Tu plan está vacío')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Vaciaste tu plan.')
    expect(screen.getByRole('heading', { level: 1, name: 'Mi plan' })).toHaveFocus()
    expect(screen.getAllByTestId('fila-sesion')).toHaveLength(1)
    expect(enlaceMiPlan()).not.toHaveTextContent('en el plan')
    expect(JSON.parse(localStorage.getItem(CLAVE_PLAN)).entrenamientos).toEqual([])
  })

  test('con un solo entrenamiento, el diálogo lo dice en singular', async () => {
    guardar({ entrenamientos: [tabata] })
    const { usuario } = renderizarApp('/mi-plan', { reloj })

    await usuario.click(screen.getByRole('button', { name: 'Vaciar plan' }))
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription('Se quitará el entrenamiento de tu plan. Tu historial de sesiones se conserva.')
  })

  test('un plan guardado dañado se reemplaza por uno vacío y válido', () => {
    localStorage.setItem(CLAVE_PLAN, '{"version":1,')
    renderizarApp('/mi-plan', { reloj })

    expect(screen.getByText('Tu plan está vacío')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CLAVE_PLAN))).toEqual({ version: VERSION_PLAN, entrenamientos: [], sesiones: [] })
  })
})
