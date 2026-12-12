import { print } from 'graphql'
import { DETALLE_ENTRENAMIENTO } from '../../services/graphql/operaciones.js'

/** POST GraphQL igual al que hace Apollo: { operationName, query, variables }. */
async function consultar(id, headers = {}) {
  const respuesta = await fetch('http://localhost/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ operationName: 'DetalleEntrenamiento', query: print(DETALLE_ENTRENAMIENTO), variables: { id } }),
  })
  return respuesta.json()
}

/** La lista se pide a la API REST, no a los datos del mock: la prueba cruzada compara las dos APIs. */
const listaRest = async () => (await fetch('http://localhost/api/entrenamientos')).json()

const sumaCalorias = (ejercicios) => ejercicios.reduce((suma, ejercicio) => suma + ejercicio.calorias, 0)

describe('query DetalleEntrenamiento', () => {
  test('devuelve el detalle con ejercicios, series, repeticiones o tiempo, y calorías, con __typename', async () => {
    const { data } = await consultar('tren-superior')
    const { entrenamiento } = data

    expect(entrenamiento).toMatchObject({
      __typename: 'Entrenamiento',
      id: 'tren-superior',
      titulo: 'Fuerza de tren superior',
      descripcion: expect.any(String),
      equipamiento: expect.any(Array),
      caloriasTotales: expect.any(Number),
    })
    expect(entrenamiento.ejercicios.length).toBeGreaterThan(1)
    for (const ejercicio of entrenamiento.ejercicios) {
      expect(ejercicio).toMatchObject({ __typename: 'Ejercicio', nombre: expect.any(String), series: expect.any(Number), calorias: expect.any(Number) })
    }
  })

  test('prueba cruzada: todo entrenamiento de la lista REST tiene su detalle en GraphQL con el mismo id, título y categoría', async () => {
    const lista = await listaRest()

    expect(lista.length).toBeGreaterThan(0)
    for (const { id, titulo, categoria } of lista) {
      const { data } = await consultar(id)
      expect(data.entrenamiento).toMatchObject({ id, titulo, categoria })
    }
  })

  test('en todo entrenamiento, caloriasTotales es la suma de las calorías de sus ejercicios', async () => {
    for (const { id } of await listaRest()) {
      const { entrenamiento } = (await consultar(id)).data
      expect(entrenamiento.caloriasTotales).toBe(sumaCalorias(entrenamiento.ejercicios))
    }
  })

  // Incluso el yoga suave gasta unas 2,5 kcal por minuto; el entrenamiento más intenso no pasa de 15
  test('las calorías de cada entrenamiento son creíbles para su duración: entre 2 y 15 kcal por minuto', async () => {
    const increibles = []
    for (const { id, duracionMinutos } of await listaRest()) {
      const { caloriasTotales, ejercicios } = (await consultar(id)).data.entrenamiento
      const porMinuto = caloriasTotales / duracionMinutos
      if (ejercicios.length > 0 && (porMinuto < 2 || porMinuto > 15)) increibles.push(`${id}: ${porMinuto.toFixed(1)} kcal/min`)
    }
    expect(increibles).toEqual([])
  })

  test('todo ejercicio tiene exactamente uno de repeticiones o duracionSegundos, y hay de los dos tipos', async () => {
    const ejercicios = []
    for (const { id } of await listaRest()) {
      ejercicios.push(...(await consultar(id)).data.entrenamiento.ejercicios)
    }

    for (const { nombre, repeticiones, duracionSegundos } of ejercicios) {
      const porRepeticiones = repeticiones !== null
      const porTiempo = duracionSegundos !== null
      expect({ nombre, exactamenteUno: porRepeticiones !== porTiempo }).toEqual({ nombre, exactamenteUno: true })
    }
    expect(ejercicios.some((ejercicio) => ejercicio.repeticiones !== null)).toBe(true)
    expect(ejercicios.some((ejercicio) => ejercicio.duracionSegundos !== null)).toBe(true)
  })

  test('los ids de los ejercicios no se repiten (Apollo guarda un objeto por __typename e id)', async () => {
    const ids = []
    for (const { id } of await listaRest()) {
      ids.push(...(await consultar(id)).data.entrenamiento.ejercicios.map((ejercicio) => ejercicio.id))
    }
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('un entrenamiento sin ejercicios cargados devuelve ejercicios: [] y 0 calorías', async () => {
    const { entrenamiento } = (await consultar('estiramientos-oficina')).data

    expect(entrenamiento.ejercicios).toEqual([])
    expect(entrenamiento.caloriasTotales).toBe(0)
  })

  test('un entrenamiento inexistente devuelve entrenamiento: null', async () => {
    const { data } = await consultar('no-existe')
    expect(data.entrenamiento).toBeNull()
  })

  test('el modo demostración responde un error GraphQL con código', async () => {
    const { errors, data } = await consultar('tren-superior', { 'x-simular': 'graphql' })

    expect(data).toBeUndefined()
    expect(errors[0]).toMatchObject({ message: expect.any(String), extensions: { code: 'SERVICIO_NO_DISPONIBLE' } })
  })
})
