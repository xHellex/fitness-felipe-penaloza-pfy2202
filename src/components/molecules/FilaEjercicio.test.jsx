import { render, screen, within } from '@testing-library/react'
import FilaEjercicio from './FilaEjercicio.jsx'

const base = { id: 'e1', descansoSegundos: 60, calorias: 45, musculos: ['pecho', 'tríceps'] }
const flexiones = { ...base, nombre: 'Flexiones de brazos', series: 3, repeticiones: 12, duracionSegundos: null }
const plancha = { ...base, nombre: 'Plancha', series: 3, repeticiones: null, duracionSegundos: 45, descansoSegundos: 30, calorias: 20, musculos: ['abdomen'] }

const renderizar = (ejercicio) => render(<ul><FilaEjercicio ejercicio={ejercicio} /></ul>)

describe('FilaEjercicio', () => {
  test('por repeticiones: muestra "3 × 12" y lo lee como series y repeticiones', () => {
    renderizar(flexiones)
    const fila = screen.getByTestId('fila-ejercicio')

    expect(within(fila).getByRole('heading', { name: 'Flexiones de brazos' })).toBeInTheDocument()
    expect(within(fila).getByText('3 × 12')).toHaveAttribute('aria-hidden', 'true')
    expect(within(fila).getByText('3 series de 12 repeticiones')).toHaveClass('sr-only')
    expect(fila).toHaveTextContent('Descanso 1 min · 45 kcal')
  })

  test('por tiempo: muestra "3 × 45 s" y lo lee como series de segundos', () => {
    renderizar(plancha)
    const fila = screen.getByTestId('fila-ejercicio')

    expect(within(fila).getByText('3 × 45 s')).toBeInTheDocument()
    expect(within(fila).getByText('3 series de 45 s')).toBeInTheDocument()
    expect(fila).toHaveTextContent('Descanso 30 s · 20 kcal')
    expect(fila).not.toHaveTextContent('repetici')
  })

  test('por tiempo con minutos, una serie y sin descanso', () => {
    renderizar({ ...plancha, nombre: 'Trote continuo', series: 1, duracionSegundos: 1200, descansoSegundos: 0 })
    const fila = screen.getByTestId('fila-ejercicio')

    expect(within(fila).getByText('1 × 20 min')).toBeInTheDocument()
    expect(within(fila).getByText('1 serie de 20 min')).toBeInTheDocument()
    expect(fila).toHaveTextContent('Sin descanso')
  })

  test('una sola repetición va en singular', () => {
    renderizar({ ...flexiones, series: 2, repeticiones: 1 })
    expect(screen.getByText('2 series de 1 repetición')).toBeInTheDocument()
  })

  test('muestra los músculos que trabaja en una lista con nombre', () => {
    renderizar(flexiones)
    const musculos = screen.getByRole('list', { name: 'Músculos que trabaja Flexiones de brazos' })

    expect(within(musculos).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['pecho', 'tríceps'])
  })
})
