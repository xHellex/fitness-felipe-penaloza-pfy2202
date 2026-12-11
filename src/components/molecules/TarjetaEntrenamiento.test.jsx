import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import TarjetaEntrenamiento from './TarjetaEntrenamiento.jsx'

const tabata = { id: 'tabata-express', titulo: 'Tabata express', categoria: 'hiit', duracionMinutos: 20, nivel: 'avanzado', resumen: 'Ocho rondas al máximo.' }
const larga = { id: 'ruta larga', titulo: 'Fondo largo', categoria: 'cardio', duracionMinutos: 75, nivel: 'principiante', resumen: 'Para el fin de semana.' }

/** Lo que recibe la página de destino: la ruta, el query string y los datos de location.state. */
function Destino() {
  const { pathname, search, state } = useLocation()
  return <output>{`${pathname}${search} · ${state?.entrenamiento?.titulo}`}</output>
}

function renderizar(entrenamiento, busqueda, { enPlan } = {}) {
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<TarjetaEntrenamiento entrenamiento={entrenamiento} busqueda={busqueda} enPlan={enPlan} />} />
        <Route path="/entrenamientos/:id" element={<Destino />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('TarjetaEntrenamiento', () => {
  test('muestra el título, la duración, la categoría y el nivel con sus nombres para la persona', () => {
    renderizar(tabata)
    const tarjeta = screen.getByTestId('tarjeta-entrenamiento')

    expect(within(tarjeta).getByRole('heading', { name: 'Tabata express' })).toBeInTheDocument()
    expect(tarjeta).toHaveTextContent('20 min')
    expect(tarjeta).toHaveTextContent('HIIT')
    expect(tarjeta).toHaveTextContent('Avanzado')
    expect(tarjeta).toHaveTextContent('Ocho rondas al máximo.')
  })

  test('si está en el plan muestra la insignia "En tu plan", de solo lectura: no es un botón', () => {
    renderizar(tabata, '', { enPlan: true })

    const tarjeta = screen.getByTestId('tarjeta-entrenamiento')
    expect(tarjeta).toHaveTextContent('En tu plan')
    expect(within(tarjeta).queryByRole('button')).not.toBeInTheDocument()
  })

  test('si no está en el plan no muestra la insignia', () => {
    renderizar(tabata)
    expect(screen.getByTestId('tarjeta-entrenamiento')).not.toHaveTextContent('En tu plan')
  })

  test('una duración de más de una hora se muestra en horas y minutos', () => {
    renderizar(larga)
    expect(screen.getByTestId('tarjeta-entrenamiento')).toHaveTextContent('1 h 15 min')
  })

  test('el enlace lleva al detalle con los datos de la tarjeta en location.state y conserva la búsqueda', async () => {
    const usuario = userEvent.setup()
    renderizar(tabata, '?simular=graphql')

    await usuario.click(screen.getByRole('link', { name: 'Tabata express' }))
    expect(screen.getByRole('status')).toHaveTextContent('/entrenamientos/tabata-express?simular=graphql · Tabata express')
  })

  test('el id va codificado en la ruta', async () => {
    const usuario = userEvent.setup()
    renderizar(larga)

    await usuario.click(screen.getByRole('link', { name: 'Fondo largo' }))
    expect(screen.getByRole('status')).toHaveTextContent('/entrenamientos/ruta%20larga')
  })
})
