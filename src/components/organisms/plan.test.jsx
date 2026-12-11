import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import ResumenProgreso from '../molecules/ResumenProgreso.jsx'
import HistorialSesiones from './HistorialSesiones.jsx'
import PlanSemanal from './PlanSemanal.jsx'

const tabata = { id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }
const carrera = { id: 'carrera-suave', titulo: 'Carrera suave', duracionMinutos: 30, caloriasTotales: 1250 }

describe('ResumenProgreso', () => {
  test('muestra la semana de lunes a domingo y sus sesiones, minutos y calorías', () => {
    render(<ResumenProgreso progreso={{ semana: '2026-12-07', sesiones: 3, minutos: 80, calorias: 1480 }} />)

    const resumen = screen.getByRole('region', { name: 'Esta semana' })
    expect(resumen).toHaveTextContent('del lunes 7 al domingo 13 de diciembre')
    expect(within(resumen).getAllByRole('term').map((termino) => termino.textContent)).toEqual(['Sesiones', 'Minutos', 'Calorías'])
    expect(within(resumen).getAllByRole('definition').map((valor) => valor.textContent)).toEqual(['3', '1 h 20 min', '1.480 kcal'])
  })
})

describe('PlanSemanal', () => {
  test('una fila por entrenamiento, con su enlace, duración y calorías, y botones con el nombre del entrenamiento', async () => {
    const usuario = userEvent.setup()
    const onRegistrar = jest.fn()
    const onQuitar = jest.fn()
    render(<MemoryRouter><PlanSemanal entrenamientos={[tabata, carrera]} onRegistrar={onRegistrar} onQuitar={onQuitar} /></MemoryRouter>)

    const filas = screen.getAllByTestId('fila-plan')
    expect(filas).toHaveLength(2)
    expect(within(filas[1]).getByRole('link', { name: 'Carrera suave' })).toHaveAttribute('href', '/entrenamientos/carrera-suave')
    expect(filas[1]).toHaveTextContent('30 min · 1.250 kcal')

    await usuario.click(screen.getByRole('button', { name: 'Registrar sesión: Tabata express' }))
    expect(onRegistrar).toHaveBeenCalledWith(tabata)
    await usuario.click(screen.getByRole('button', { name: 'Quitar del plan: Carrera suave' }))
    expect(onQuitar).toHaveBeenCalledWith(carrera)
  })
})

describe('HistorialSesiones', () => {
  test('la sesión más reciente primero, con la fecha en hora de Chile', () => {
    const sesiones = [
      { entrenamientoId: 'tabata-express', titulo: 'Tabata express', minutos: 20, calorias: 115, fecha: '2026-12-07T02:59:00.000Z' },
      { entrenamientoId: 'carrera-suave', titulo: 'Carrera suave', minutos: 30, calorias: 1250, fecha: '2026-12-08T12:00:00.000Z' },
    ]
    render(<HistorialSesiones sesiones={sesiones} />)

    const filas = screen.getAllByTestId('fila-sesion')
    expect(filas[0]).toHaveTextContent('Carrera suave')
    expect(filas[1]).toHaveTextContent('Tabata express')
    expect(filas[1]).toHaveTextContent('domingo 6 de diciembre, 23:59')
    expect(filas[1]).toHaveTextContent('20 min · 115 kcal')
    expect(within(filas[1]).getByText('domingo 6 de diciembre, 23:59')).toHaveAttribute('datetime', '2026-12-07T02:59:00.000Z')
  })

  test('sin sesiones, un mensaje que explica cómo registrar la primera', () => {
    render(<HistorialSesiones sesiones={[]} />)
    expect(screen.getByText('Todavía no registras sesiones')).toBeInTheDocument()
    expect(screen.queryAllByTestId('fila-sesion')).toHaveLength(0)
  })
})
