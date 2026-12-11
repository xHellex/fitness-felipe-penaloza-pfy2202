import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import PlantillaSitio from './PlantillaSitio.jsx'

/** Página de prueba que muestra la URL actual, para comprobar adónde lleva cada enlace. */
function Pagina() {
  const { pathname, search } = useLocation()
  return <h1>{`${pathname}${search}`}</h1>
}

function renderizar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route element={<PlantillaSitio enPlan={1} />}>
          <Route path="*" element={<Pagina />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('PlantillaSitio', () => {
  test('tiene el salto al contenido, la cabecera, el contenido de la ruta y el pie', () => {
    renderizar('/entrenamientos')

    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('/entrenamientos')
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  test('sin modo demostración no muestra el aviso', () => {
    renderizar('/entrenamientos')
    expect(screen.queryByText(/Modo demostración/)).not.toBeInTheDocument()
  })

  test('el aviso del modo demostración describe la falla en palabras de la persona, sin el valor técnico', () => {
    renderizar('/entrenamientos/tabata-express?simular=graphql')

    expect(screen.getByText(/Modo demostración/)).toHaveTextContent('se simula el detalle de los ejercicios sin servicio')
    expect(screen.getByText(/Modo demostración/)).not.toHaveTextContent('graphql')
  })

  test('un valor desconocido de simular se describe como una falla', () => {
    renderizar('/?simular=otra')
    expect(screen.getByText(/Modo demostración/)).toHaveTextContent('se simula una falla')
  })

  test('"Salir del modo demostración" quita solo simular y conserva la ruta y los otros parámetros', async () => {
    const usuario = userEvent.setup()
    renderizar('/entrenamientos?categoria=fuerza&simular=servidor')

    await usuario.click(screen.getByRole('link', { name: 'Salir del modo demostración' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^\/entrenamientos\?categoria=fuerza$/)
    expect(screen.queryByText(/Modo demostración/)).not.toBeInTheDocument()
  })
})
