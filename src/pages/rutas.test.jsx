import { screen, within } from '@testing-library/react'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'

const h1 = (name) => screen.findByRole('heading', { level: 1, name })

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
