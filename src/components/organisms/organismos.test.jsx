import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import CabeceraSitio from './CabeceraSitio.jsx'
import DetalleEjercicios, { EsqueletoEjercicios } from './DetalleEjercicios.jsx'
import ListaEntrenamientos, { EsqueletoLista } from './ListaEntrenamientos.jsx'
import PieSitio from './PieSitio.jsx'

const entrenamientos = [
  { id: 'a', titulo: 'Carrera suave', categoria: 'cardio', duracionMinutos: 30, nivel: 'principiante', resumen: 'Trote.' },
  { id: 'b', titulo: 'Piernas y glúteos', categoria: 'fuerza', duracionMinutos: 50, nivel: 'avanzado', resumen: 'Sentadillas.' },
  { id: 'c', titulo: 'Movilidad de caderas', categoria: 'movilidad', duracionMinutos: 20, nivel: 'intermedio', resumen: 'Rotaciones.' },
]

const ejercicio = (id, nombre, repeticiones, duracionSegundos, calorias) => ({
  id, nombre, series: 3, repeticiones, duracionSegundos, descansoSegundos: 30, calorias, musculos: ['piernas'],
})

const detalle = {
  descripcion: 'Fuerza para el tren inferior.',
  equipamiento: ['Mancuernas', 'Barra'],
  caloriasTotales: 1250,
  ejercicios: [ejercicio('e1', 'Sentadilla', 12, null, 700), ejercicio('e2', 'Sentadilla isométrica', null, 40, 550)],
}

const conRouter = (ui, ruta = '/') => render(<MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>)

describe('ListaEntrenamientos', () => {
  test('una tarjeta por entrenamiento, en el orden recibido', () => {
    conRouter(<ListaEntrenamientos entrenamientos={entrenamientos} />)

    const tarjetas = screen.getAllByTestId('tarjeta-entrenamiento')
    expect(tarjetas.map((tarjeta) => within(tarjeta).getByRole('heading').textContent)).toEqual(['Carrera suave', 'Piernas y glúteos', 'Movilidad de caderas'])
  })

  test('marca "En tu plan" solo en las tarjetas cuyos id están en idsEnPlan', () => {
    conRouter(<ListaEntrenamientos entrenamientos={entrenamientos} idsEnPlan={['b']} />)

    const conInsignia = screen.getAllByTestId('tarjeta-entrenamiento').filter((tarjeta) => tarjeta.textContent.includes('En tu plan'))
    expect(conInsignia.map((tarjeta) => within(tarjeta).getByRole('heading').textContent)).toEqual(['Piernas y glúteos'])
  })

  test('el esqueleto es un estado con nombre accesible y texto visible, y sus bloques no se anuncian', () => {
    render(<EsqueletoLista />)

    expect(screen.getByRole('status', { name: 'Cargando entrenamientos…' })).toHaveTextContent('Cargando entrenamientos…')
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })
})

describe('DetalleEjercicios', () => {
  test('muestra la descripción, el total de calorías, la cantidad de ejercicios, el equipamiento y una fila por ejercicio', () => {
    render(<DetalleEjercicios detalle={detalle} />)

    expect(screen.getByText('Fuerza para el tren inferior.')).toBeInTheDocument()
    const terminos = screen.getAllByRole('term').map((termino) => termino.textContent)
    const valores = screen.getAllByRole('definition').map((valor) => valor.textContent.trim())
    expect(Object.fromEntries(terminos.map((termino, indice) => [termino, valores[indice]]))).toEqual({
      'Calorías estimadas': '1.250 kcal',
      Ejercicios: '2',
      Equipamiento: 'Mancuernas, Barra',
    })
    const lista = screen.getByRole('list', { name: 'Ejercicios (2 ejercicios)' })
    expect(within(lista).getAllByTestId('fila-ejercicio')).toHaveLength(2)
    expect(lista).toHaveTextContent('3 × 12')
    expect(lista).toHaveTextContent('3 × 40 s')
  })

  test('sin equipamiento lo dice, y un solo ejercicio va en singular', () => {
    render(<DetalleEjercicios detalle={{ ...detalle, equipamiento: [], ejercicios: [detalle.ejercicios[0]], caloriasTotales: 700 }} />)

    expect(screen.getByText('No necesitas nada')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Ejercicios (1 ejercicio)' })).toBeInTheDocument()
  })

  test('sin ejercicios muestra el estado vacío con la acción que recibe', () => {
    render(
      <DetalleEjercicios detalle={{ ...detalle, ejercicios: [], caloriasTotales: 0 }}>
        <a href="/entrenamientos">Ver otros entrenamientos</a>
      </DetalleEjercicios>,
    )

    expect(screen.getByText('Este entrenamiento aún no tiene ejercicios')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver otros entrenamientos' })).toBeInTheDocument()
    expect(screen.queryByTestId('fila-ejercicio')).not.toBeInTheDocument()
  })

  test('el esqueleto de los ejercicios no tiene texto', () => {
    render(<EsqueletoEjercicios />)
    expect(document.body).not.toHaveTextContent(/\S/)
  })
})

describe('CabeceraSitio y PieSitio', () => {
  test('el menú marca la página actual y muestra cuántos entrenamientos hay en el plan', () => {
    conRouter(<CabeceraSitio enPlan={2} />, '/entrenamientos')
    const menu = screen.getByRole('navigation', { name: 'Menú principal' })

    expect(within(menu).getByRole('link', { name: 'Entrenamientos' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current')
    expect(within(menu).getByRole('link', { name: 'Mi plan 2 en el plan' })).toBeInTheDocument()
  })

  test('sin entrenamientos en el plan no muestra el contador', () => {
    conRouter(<CabeceraSitio />)
    expect(screen.getByRole('link', { name: 'Mi plan' })).toBeInTheDocument()
  })

  test('el pie dice que los datos son de demostración', () => {
    render(<PieSitio />)
    expect(screen.getByRole('contentinfo')).toHaveTextContent('datos de demostración')
  })
})
