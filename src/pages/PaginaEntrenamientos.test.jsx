import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderizarApp, ubicacionActual } from '../../test/renderizar.jsx'
import { entrenamientos } from '../mocks/datos/entrenamientos.js'
import { servidor } from '../mocks/node.js'
import { CLAVE_PLAN, VERSION_PLAN } from '../context/plan.js'

const tarjetas = () => screen.findAllByTestId('tarjeta-entrenamiento')
const titulos = async () => (await tarjetas()).map((tarjeta) => within(tarjeta).getByRole('heading').textContent)

describe('lista de entrenamientos: flujo completo', () => {
  test('lista → filtrar → buscar → abrir un detalle → ver los ejercicios y el total de calorías', async () => {
    const { usuario } = renderizarApp('/entrenamientos')
    expect(await tarjetas()).toHaveLength(entrenamientos.length)

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Categoría' }), 'Fuerza')
    await waitFor(async () => expect(await titulos()).toEqual(['Fuerza de tren superior', 'Piernas y glúteos', 'Cuerpo completo con mancuernas']))
    expect(ubicacionActual()).toBe('/entrenamientos?categoria=fuerza')

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar por título' }), 'GLUTEOS')
    expect(await titulos()).toEqual(['Piernas y glúteos'])

    await usuario.click(screen.getByRole('link', { name: 'Piernas y glúteos' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Piernas y glúteos' })).toBeInTheDocument()
    const ejercicios = await screen.findByRole('list', { name: /^Ejercicios/ })
    expect(within(ejercicios).getAllByTestId('fila-ejercicio')).toHaveLength(4)
    // El total de calorías es la suma de las de cada ejercicio: 70 + 50 + 60 + 20
    expect(within(screen.getByRole('region', { name: 'Ejercicios' })).getByText('200 kcal')).toBeInTheDocument()

    await usuario.click(screen.getByRole('link', { name: 'Volver a los entrenamientos' }))
    expect(ubicacionActual()).toBe('/entrenamientos?categoria=fuerza')
    expect(await titulos()).toEqual(['Fuerza de tren superior', 'Piernas y glúteos', 'Cuerpo completo con mancuernas'])
  })

  test('las tarjetas de los entrenamientos que ya están en el plan dicen "En tu plan"', async () => {
    const tabata = { id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 115 }
    localStorage.setItem(CLAVE_PLAN, JSON.stringify({ version: VERSION_PLAN, entrenamientos: [tabata], sesiones: [] }))
    renderizarApp('/entrenamientos?categoria=hiit')

    const [primera, segunda] = await tarjetas()
    expect(primera).toHaveTextContent('Tabata express')
    expect(primera).toHaveTextContent('En tu plan')
    expect(segunda).not.toHaveTextContent('En tu plan')
  })

  test('la categoría que llega en la URL queda elegida en el filtro', async () => {
    renderizarApp('/entrenamientos?categoria=hiit')

    expect(await titulos()).toEqual(['Tabata express', 'HIIT quema total'])
    expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveValue('hiit')
  })

  test('al cambiar de categoría se conservan los otros parámetros y Atrás vuelve a la categoría anterior', async () => {
    const { usuario } = renderizarApp('/entrenamientos?categoria=cardio&orden=x')
    await tarjetas()

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Categoría' }), 'Movilidad')
    expect(ubicacionActual()).toBe('/entrenamientos?categoria=movilidad&orden=x')

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Categoría' }), 'Todas')
    expect(ubicacionActual()).toBe('/entrenamientos?orden=x')
  })

  test('el menú marca Entrenamientos como la página actual', async () => {
    renderizarApp('/entrenamientos')
    const menu = screen.getByRole('navigation', { name: 'Menú principal' })

    expect(within(menu).getByRole('link', { name: 'Entrenamientos' })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toBe('Entrenamientos · Pulso')
    await tarjetas()
  })
})

describe('lista de entrenamientos: estados vacíos y errores', () => {
  test('una categoría sin entrenamientos muestra el estado vacío, y "Ver todas las categorías" quita el filtro', async () => {
    const { usuario } = renderizarApp('/entrenamientos?categoria=natacion')

    expect(await screen.findByText('Todavía no hay entrenamientos de Natación')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Ver todas las categorías' }))
    expect(await tarjetas()).toHaveLength(entrenamientos.length)
    expect(ubicacionActual()).toBe('/entrenamientos')
  })

  test('sin ninguna categoría elegida y sin entrenamientos, el estado vacío no nombra una categoría', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([])))
    renderizarApp('/entrenamientos')

    expect(await screen.findByText('Todavía no hay entrenamientos')).toBeInTheDocument()
  })

  test('una búsqueda sin coincidencias lo dice, y "Mostrar todos" borra la búsqueda', async () => {
    const { usuario } = renderizarApp('/entrenamientos')
    await tarjetas()

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar por título' }), 'zumba')
    expect(screen.getByText('Ningún entrenamiento coincide con «zumba»')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Mostrar todos' }))
    expect(await tarjetas()).toHaveLength(entrenamientos.length)
  })

  test('un 500 muestra el mensaje con Reintentar, y Reintentar trae la lista', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({ mensaje: 'El servicio no responde.' }, { status: 500 }), { once: true }))
    const { usuario } = renderizarApp('/entrenamientos')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('El servicio tuvo un problema')
    await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
    expect(await tarjetas()).toHaveLength(entrenamientos.length)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('sin conexión muestra su mensaje con Reintentar', async () => {
    renderizarApp('/entrenamientos?simular=red')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Sin conexión')
    expect(within(alerta).getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  test('una respuesta con forma incorrecta muestra su mensaje sin Reintentar', async () => {
    renderizarApp('/entrenamientos?simular=forma')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Recibimos información incompleta')
    expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  test('en el modo demostración, las tarjetas llevan simular al detalle', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json(entrenamientos.slice(0, 1)), { once: true }))
    const { usuario } = renderizarApp('/entrenamientos?categoria=cardio&simular=graphql')

    await usuario.click(await screen.findByRole('link', { name: 'Carrera suave' }))
    expect(ubicacionActual()).toBe('/entrenamientos/carrera-suave?simular=graphql')
  })
})
