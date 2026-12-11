import { screen, within } from '@testing-library/react'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'
import { CLAVE_PLAN, VERSION_PLAN } from '../context/plan.js'

const h1 = (name) => screen.findByRole('heading', { level: 1, name })

// Miércoles 9 de enero de 2030 en Chile (lunes 7 a domingo 13): una semana que no es la de hoy,
// para que una página que leyera la fecha del equipo en vez del reloj de la app haga fallar la prueba
const reloj = () => new Date('2030-01-09T15:00:00Z')
const tabata = { id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }
const guardarPlan = (plan) => localStorage.setItem(CLAVE_PLAN, JSON.stringify({ version: VERSION_PLAN, entrenamientos: [], sesiones: [], ...plan }))
const progreso = () => within(screen.getByRole('region', { name: 'Esta semana' })).getAllByRole('definition').map((valor) => valor.textContent)

describe('inicio: el progreso de la semana, si hay plan', () => {
  test('con sesiones esta semana muestra su progreso y lleva a Mi plan', async () => {
    guardarPlan({
      entrenamientos: [tabata],
      sesiones: [{ entrenamientoId: 'tabata-express', titulo: 'Tabata express', minutos: 20, calorias: 115, fecha: '2030-01-08T12:00:00.000Z' }],
    })
    const { usuario } = renderizarApp('/', { reloj })

    expect(screen.getByRole('region', { name: 'Esta semana' })).toHaveTextContent('del lunes 7 al domingo 13 de enero')
    expect(progreso()).toEqual(['1', '20 min', '115 kcal'])
    await usuario.click(screen.getByRole('link', { name: 'Ir a Mi plan' }))
    expect(ubicacionActual()).toBe('/mi-plan')
  })

  test('con entrenamientos en el plan pero sin sesiones, el progreso en cero', () => {
    guardarPlan({ entrenamientos: [tabata] })
    renderizarApp('/', { reloj })
    expect(progreso()).toEqual(['0', '0 min', '0 kcal'])
  })

  test('sin plan no muestra el progreso', () => {
    renderizarApp('/', { reloj })
    expect(screen.queryByRole('region', { name: 'Esta semana' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ir a Mi plan' })).not.toBeInTheDocument()
  })
})

describe('rutas: inicio y 404', () => {
  test('el inicio presenta Pulso y lleva a la lista, también filtrada por categoría', async () => {
    const { usuario } = renderizarApp('/')

    expect(await h1('Pulso')).toBeInTheDocument()
    expect(document.title).toBe('Inicio · Pulso')
    await usuario.click(screen.getByRole('link', { name: 'HIIT' }))
    expect(ubicacionActual()).toBe('/entrenamientos?categoria=hiit')
    await screen.findAllByTestId('tarjeta-entrenamiento')
  })

  test('una ruta que no existe muestra la página 404 con salidas', async () => {
    const { usuario } = renderizarApp('/no-existe')

    expect(await h1('No encontramos esta página')).toBeInTheDocument()
    expect(document.title).toBe('Página no encontrada · Pulso')
    await usuario.click(within(screen.getByRole('main')).getByRole('link', { name: 'Ir al inicio' }))
    expect(ubicacionActual()).toBe('/')
  })
})

describe('foco: solo al cambiar de ruta', () => {
  test('en la primera carga el foco no se mueve', async () => {
    renderizarApp('/entrenamientos')

    await screen.findAllByTestId('tarjeta-entrenamiento')
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus()
  })

  test('al cambiar de ruta el foco va al <h1> de la página nueva', async () => {
    const { usuario } = renderizarApp('/entrenamientos')

    await usuario.click(await screen.findByRole('link', { name: 'Tabata express' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Tabata express' })).toHaveFocus()

    await usuario.click(screen.getByRole('link', { name: 'Volver a los entrenamientos' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Entrenamientos' })).toHaveFocus()
  })

  test('cambiar de categoría (solo cambian los parámetros) no mueve el foco: sigue en el filtro', async () => {
    const { usuario } = renderizarApp('/entrenamientos')
    await screen.findAllByTestId('tarjeta-entrenamiento')
    const filtro = screen.getByRole('combobox', { name: 'Categoría' })

    await usuario.selectOptions(filtro, 'Cardio')
    expect(ubicacionActual()).toBe('/entrenamientos?categoria=cardio')
    expect(filtro).toHaveFocus()
  })

  test('si la lista termina de cargar después de navegar, el foco no sale del buscador', async () => {
    const { usuario } = renderizarApp('/')
    await usuario.click(screen.getByRole('link', { name: 'Ver entrenamientos' }))
    await screen.findAllByTestId('tarjeta-entrenamiento')
    const buscador = screen.getByRole('searchbox', { name: 'Buscar por título' })

    await usuario.click(buscador)
    await usuario.type(buscador, 'tabata')
    expect(buscador).toHaveFocus()
  })
})
