import { screen, within } from '@testing-library/react'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'
import { entrenamientos } from '../mocks/datos/entrenamientos.js'

const tabata = entrenamientos.find((e) => e.id === 'tabata-express')
const desdeLista = (id, search = '') => ({
  pathname: `/entrenamientos/${id}`,
  search,
  state: { entrenamiento: entrenamientos.find((e) => e.id === id), origen: '?categoria=hiit' },
})

const seccionEjercicios = () => screen.getByRole('region', { name: 'Ejercicios' })
const seccionEncabezado = () => screen.getByRole('region', { name: 'Datos del entrenamiento' })

describe('detalle: encabezado (REST) y ejercicios (GraphQL) con estados independientes', () => {
  test('muestra el encabezado con duración, categoría y nivel, y los ejercicios con sus series', async () => {
    renderizarApp('/entrenamientos/tabata-express')

    expect(await screen.findByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
    expect(seccionEncabezado()).toHaveTextContent('20 min')
    expect(seccionEncabezado()).toHaveTextContent('HIIT')
    expect(seccionEncabezado()).toHaveTextContent('Avanzado')
    const filas = await within(seccionEjercicios()).findAllByTestId('fila-ejercicio')
    expect(filas.map((fila) => within(fila).getByRole('heading').textContent)).toEqual(['Sentadilla con salto', 'Escaladores'])
    expect(filas[0]).toHaveTextContent('8 × 20 s')
    expect(document.title).toBe('Tabata express · Pulso')
  })

  test('un error GraphQL queda aislado en los ejercicios: el encabezado sigue visible', async () => {
    renderizarApp(desdeLista('tabata-express', '?simular=graphql'))

    expect(screen.getByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
    const alerta = await within(seccionEjercicios()).findByRole('alert')
    expect(alerta).toHaveTextContent('El servicio tuvo un problema')
    expect(within(alerta).getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
    expect(within(seccionEncabezado()).queryByRole('alert')).not.toBeInTheDocument()
    expect(seccionEncabezado()).toHaveTextContent('20 min')
  })

  test('al salir del modo demostración después del error GraphQL, los ejercicios se cargan', async () => {
    const { usuario } = renderizarApp(desdeLista('tabata-express', '?simular=graphql'))
    await within(seccionEjercicios()).findByRole('alert')

    await usuario.click(screen.getByRole('link', { name: 'Salir del modo demostración' }))
    expect(await within(seccionEjercicios()).findAllByTestId('fila-ejercicio')).toHaveLength(2)
    expect(within(seccionEjercicios()).queryByRole('alert')).not.toBeInTheDocument()
  })

  test('un error REST queda aislado en el encabezado: los ejercicios cargan igual', async () => {
    renderizarApp('/entrenamientos/tabata-express?simular=servidor')

    const alerta = await within(seccionEncabezado()).findByRole('alert')
    expect(within(alerta).getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
    expect(await within(seccionEjercicios()).findAllByTestId('fila-ejercicio')).toHaveLength(2)
    // El título llega igual desde GraphQL: el <h1> nunca muestra el id
    expect(screen.getByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
  })

  test('mientras carga por enlace directo, el <h1> dice que está cargando (nunca muestra el id)', async () => {
    renderizarApp('/entrenamientos/tabata-express')

    expect(screen.getByRole('heading', { level: 1, name: 'Cargando entrenamiento…' })).toBeInTheDocument()
    expect(within(seccionEjercicios()).getByRole('status')).toHaveTextContent('Cargando ejercicios…')
    expect(await screen.findByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
  })

  test('un entrenamiento inexistente no ofrece Reintentar y lleva a la lista', async () => {
    const { usuario } = renderizarApp('/entrenamientos/no-existe')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('No encontramos ese entrenamiento')
    expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Entrenamiento no disponible' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Ejercicios' })).not.toBeInTheDocument()

    await usuario.click(within(alerta).getByRole('link', { name: 'Ver los entrenamientos' }))
    expect(ubicacionActual()).toBe('/entrenamientos')
  })

  test('con datos de la lista de un entrenamiento que ya no existe (historial viejo), los ejercicios lo dicen sin Reintentar', async () => {
    const retirado = { ...tabata, id: 'retirado', titulo: 'Entrenamiento retirado' }
    renderizarApp({ pathname: '/entrenamientos/retirado', state: { entrenamiento: retirado } })

    expect(screen.getByRole('heading', { level: 1, name: 'Entrenamiento retirado' })).toBeInTheDocument()
    const alerta = await within(seccionEjercicios()).findByRole('alert')
    expect(alerta).toHaveTextContent('No encontramos ese entrenamiento')
    expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(within(alerta).getByRole('link', { name: 'Ver los entrenamientos' })).toBeInTheDocument()
  })

  test('un entrenamiento sin ejercicios muestra el estado vacío con un enlace a la lista', async () => {
    renderizarApp(desdeLista('estiramientos-oficina'))

    expect(await within(seccionEjercicios()).findByText('Este entrenamiento aún no tiene ejercicios')).toBeInTheDocument()
    expect(within(seccionEjercicios()).getByRole('link', { name: 'Ver otros entrenamientos' })).toBeInTheDocument()
  })

  test('"Volver a los entrenamientos" vuelve a la lista con el filtro con que se llegó', async () => {
    const { usuario } = renderizarApp(desdeLista('tabata-express'))

    await usuario.click(screen.getByRole('link', { name: 'Volver a los entrenamientos' }))
    expect(ubicacionActual()).toBe('/entrenamientos?categoria=hiit')
  })

  test('un origen que no es un query string (historial viejo o alterado) se ignora al volver', async () => {
    const { usuario } = renderizarApp({ pathname: '/entrenamientos/tabata-express', state: { entrenamiento: tabata, origen: 'categoria=hiit' } })

    await usuario.click(screen.getByRole('link', { name: 'Volver a los entrenamientos' }))
    expect(ubicacionActual()).toBe('/entrenamientos')
  })

  test('por enlace directo, "Volver a los entrenamientos" lleva a la lista completa', async () => {
    const { usuario } = renderizarApp('/entrenamientos/tabata-express')
    await screen.findByRole('heading', { level: 1, name: tabata.titulo })

    await usuario.click(screen.getByRole('link', { name: 'Volver a los entrenamientos' }))
    expect(ubicacionActual()).toBe('/entrenamientos')
  })
})
