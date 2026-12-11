import { interpretarDetalle } from './detalle.js'

const porRepeticiones = { id: 'e1', nombre: 'Flexiones', series: 3, repeticiones: 12, duracionSegundos: null, descansoSegundos: 60, calorias: 30, musculos: ['pecho'] }
const porTiempo = { id: 'e2', nombre: 'Plancha', series: 3, repeticiones: null, duracionSegundos: 45, descansoSegundos: 30, calorias: 15, musculos: ['abdomen'] }

const valido = {
  id: 'tren-superior',
  titulo: 'Fuerza de tren superior',
  categoria: 'fuerza',
  descripcion: 'Pecho, espalda y brazos.',
  equipamiento: ['Mancuernas'],
  caloriasTotales: 45,
  ejercicios: [porRepeticiones, porTiempo],
}

const conEjercicio = (cambios) => ({ ...valido, ejercicios: [{ ...porRepeticiones, ...cambios }, porTiempo] })
const rechaza = (entrenamiento) => expect(() => interpretarDetalle(entrenamiento)).toThrow(expect.objectContaining({ tipo: 'respuesta' }))

describe('interpretarDetalle', () => {
  test('entrega el detalle si tiene la forma esperada, con ejercicios por repeticiones y por tiempo', () => {
    expect(interpretarDetalle(valido)).toBe(valido)
  })

  test('un entrenamiento sin ejercicios y con 0 calorías es válido (estado vacío del detalle)', () => {
    const vacio = { ...valido, ejercicios: [], caloriasTotales: 0 }
    expect(interpretarDetalle(vacio)).toBe(vacio)
  })

  test('entrenamiento: null significa que no existe (GraphQL responde 200 igual)', () => {
    expect(() => interpretarDetalle(null)).toThrow(expect.objectContaining({ tipo: 'no-encontrado' }))
  })

  test('sin el campo entrenamiento (undefined) es un error de forma, no un inexistente', () => {
    rechaza(undefined)
  })

  // Un caso por regla: si un caso rompiera dos reglas, quitar una de ellas no haría fallar la prueba
  test('un ejercicio con repeticiones y duración a la vez es inválido', () => {
    rechaza(conEjercicio({ duracionSegundos: 45 }))
  })

  test('un ejercicio sin repeticiones ni duración es inválido', () => {
    rechaza(conEjercicio({ repeticiones: null }))
  })

  test('repeticiones que no son un entero positivo son inválidas', () => {
    rechaza(conEjercicio({ repeticiones: '12' }))
  })

  test('caloriasTotales distinto de la suma de los ejercicios es inválido', () => {
    rechaza({ ...valido, caloriasTotales: 46 })
  })

  test('ejercicios que no son un arreglo son inválidos', () => {
    rechaza({ ...valido, ejercicios: null })
  })

  test('un detalle sin título es inválido', () => {
    rechaza({ ...valido, titulo: '' })
  })

  test('un ejercicio sin nombre es inválido', () => {
    rechaza(conEjercicio({ nombre: '' }))
  })
})
