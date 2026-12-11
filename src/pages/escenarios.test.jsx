import { screen, waitFor, within } from '@testing-library/react'
import { graphql, http, HttpResponse } from 'msw'
import { contarPeticiones } from '../../test/escuchas.js'
import { renderizarApp } from '../../test/renderizar.jsx'
import { entrenamientos } from '../mocks/datos/entrenamientos.js'
import { servidor } from '../mocks/node.js'

/*
 * Tabla de escenarios de carga (README): una prueba por fila. Cada una comprueba lo que ve la persona,
 * los datos que se conservan y cuántas peticiones REST y GraphQL se hacen.
 */

const tabata = entrenamientos.find((e) => e.id === 'tabata-express')
const ejercicios = () => screen.getByRole('region', { name: 'Ejercicios' })
const encabezado = () => screen.getByRole('region', { name: 'Datos del entrenamiento' })

/**
 * La siguiente respuesta espera hasta que la prueba la libere: sin esto, el mock responde tan rápido
 * que el estado intermedio no alcanza a verse. Al liberarla sin respuesta, la atiende el handler normal.
 */
function retener(handler) {
  let liberar
  const enEspera = new Promise((resolver) => {
    liberar = resolver
  })
  servidor.use(handler(() => enEspera))
  return () => liberar(undefined)
}
const retenerSiguienteLista = () => retener((resolver) => http.get('*/api/entrenamientos', resolver, { once: true }))
const retenerSiguienteDetalle = () => retener((resolver) => graphql.query('DetalleEntrenamiento', resolver, { once: true }))

describe('escenarios de carga', () => {
  test('primera carga de la lista: esqueleto y "Cargando entrenamientos…" (1 REST)', async () => {
    const peticiones = contarPeticiones()
    renderizarApp('/entrenamientos')

    expect(screen.getByRole('status', { name: 'Cargando entrenamientos…' })).toHaveTextContent('Cargando entrenamientos…')
    expect(screen.queryByTestId('tarjeta-entrenamiento')).not.toBeInTheDocument()
    expect(await screen.findAllByTestId('tarjeta-entrenamiento')).toHaveLength(entrenamientos.length)
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })

  test('cambiar de categoría con datos en pantalla: la lista anterior con "Actualizando…" visible (1 REST más)', async () => {
    const peticiones = contarPeticiones()
    const { usuario } = renderizarApp('/entrenamientos')
    await screen.findAllByTestId('tarjeta-entrenamiento')

    const liberar = retenerSiguienteLista()
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Categoría' }), 'Fuerza')
    expect(await screen.findByText('Actualizando…')).toBeVisible()
    expect(screen.getAllByTestId('tarjeta-entrenamiento')).toHaveLength(entrenamientos.length)

    liberar()
    await waitFor(() => expect(screen.getAllByTestId('tarjeta-entrenamiento')).toHaveLength(3))
    expect(screen.queryByText('Actualizando…')).not.toBeInTheDocument()
    expect(peticiones).toEqual({ rest: 2, graphql: 0 })
  })

  test('abrir un detalle desde la lista: el encabezado al instante y un esqueleto en los ejercicios (0 REST + 1 GraphQL)', async () => {
    const { usuario } = renderizarApp('/entrenamientos?categoria=hiit')
    await screen.findAllByTestId('tarjeta-entrenamiento')
    const peticiones = contarPeticiones()
    const liberar = retenerSiguienteDetalle()

    await usuario.click(screen.getByRole('link', { name: 'Tabata express' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
    expect(encabezado()).toHaveTextContent('20 min')
    expect(within(ejercicios()).getByRole('status')).toHaveTextContent('Cargando ejercicios…')

    liberar()
    expect(await within(ejercicios()).findAllByTestId('fila-ejercicio')).toHaveLength(2)
    expect(peticiones).toEqual({ rest: 0, graphql: 1 })
  })

  test('recargar un detalle al que se llegó desde la lista: location.state sigue ahí (0 REST + 1 GraphQL)', async () => {
    const peticiones = contarPeticiones()
    // Una recarga: la entrada del historial conserva su state y Apollo empieza con la caché vacía
    renderizarApp({ pathname: '/entrenamientos/tabata-express', state: { entrenamiento: tabata, origen: '' } })

    expect(screen.getByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
    expect(await within(ejercicios()).findAllByTestId('fila-ejercicio')).toHaveLength(2)
    expect(peticiones).toEqual({ rest: 0, graphql: 1 })
  })

  test('abrir un detalle por enlace directo: esqueletos que cargan por separado (1 REST + 1 GraphQL)', async () => {
    const peticiones = contarPeticiones()
    renderizarApp('/entrenamientos/tabata-express')

    expect(screen.getByRole('heading', { level: 1, name: 'Cargando entrenamiento…' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'Tabata express' })).toBeInTheDocument()
    expect(await within(ejercicios()).findAllByTestId('fila-ejercicio')).toHaveLength(2)
    expect(peticiones).toEqual({ rest: 1, graphql: 1 })
  })

  test('volver a un detalle ya visitado: todo al instante, sin indicador (0 peticiones)', async () => {
    const { usuario } = renderizarApp('/entrenamientos?categoria=hiit')
    await usuario.click(await screen.findByRole('link', { name: 'Tabata express' }))
    await within(ejercicios()).findAllByTestId('fila-ejercicio')
    await usuario.click(screen.getByRole('link', { name: 'Volver a los entrenamientos' }))
    await screen.findAllByTestId('tarjeta-entrenamiento')

    const peticiones = contarPeticiones()
    await usuario.click(screen.getByRole('link', { name: 'Tabata express' }))
    expect(within(ejercicios()).getAllByTestId('fila-ejercicio')).toHaveLength(2)
    expect(within(ejercicios()).queryByRole('status')).not.toBeInTheDocument()
    expect(peticiones).toEqual({ rest: 0, graphql: 0 })
  })

  test('reintentar después de un error: "Cargando entrenamientos…" en lugar del mensaje, y después los datos (1 REST)', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({ mensaje: 'No responde.' }, { status: 500 }), { once: true }))
    const { usuario } = renderizarApp('/entrenamientos')
    const alerta = await screen.findByRole('alert')

    const peticiones = contarPeticiones()
    const liberar = retenerSiguienteLista()
    await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Cargando entrenamientos…' })).toHaveTextContent('Cargando entrenamientos…')

    liberar()
    expect(await screen.findAllByTestId('tarjeta-entrenamiento')).toHaveLength(entrenamientos.length)
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })

  test('reintentar con la lista anterior a la vista: el error encima de la lista y "Actualizando…" al reintentar (1 REST)', async () => {
    const { usuario } = renderizarApp('/entrenamientos')
    await screen.findAllByTestId('tarjeta-entrenamiento')
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({ mensaje: 'No responde.' }, { status: 500 }), { once: true }))
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Categoría' }), 'Fuerza')

    const alerta = await screen.findByRole('alert')
    expect(screen.getAllByTestId('tarjeta-entrenamiento')).toHaveLength(entrenamientos.length)
    expect(screen.getByText('Mientras tanto, sigues viendo la lista anterior.')).toBeVisible()

    const peticiones = contarPeticiones()
    const liberar = retenerSiguienteLista()
    await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByText('Mientras tanto, sigues viendo la lista anterior.')).not.toBeInTheDocument()
    expect(screen.getByText('Actualizando…')).toBeVisible()
    expect(screen.getAllByTestId('tarjeta-entrenamiento')).toHaveLength(entrenamientos.length)

    liberar()
    await waitFor(() => expect(screen.getAllByTestId('tarjeta-entrenamiento')).toHaveLength(3))
    expect(peticiones).toEqual({ rest: 1, graphql: 0 })
  })
})
