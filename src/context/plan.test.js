import process from 'node:process'
import * as registro from '../utils/registro.js'
import { CLAVE_PLAN, VERSION_PLAN, cargarPlan, guardarPlan, inicioDeSemana, planReducer, planVacio, progresoSemanal } from './plan.js'

const tabata = { id: 'tabata-express', titulo: 'Tabata express', duracionMinutos: 20, caloriasTotales: 180 }
const carrera = { id: 'carrera-suave', titulo: 'Carrera suave', duracionMinutos: 30, caloriasTotales: 250 }
const conPlan = (...entrenamientos) => ({ ...planVacio(), entrenamientos })
const sesion = (entrenamiento, fecha) => ({
  entrenamientoId: entrenamiento.id, titulo: entrenamiento.titulo, minutos: entrenamiento.duracionMinutos, calorias: entrenamiento.caloriasTotales, fecha,
})

/** Un localStorage de mentira: guarda en un Map, o falla en la operación indicada. */
function almacenFalso(inicial = {}, { fallaAl } = {}) {
  const datos = new Map(Object.entries(inicial))
  return {
    datos,
    getItem: (clave) => {
      if (fallaAl === 'leer') throw new DOMException('Acceso denegado', 'SecurityError')
      return datos.has(clave) ? datos.get(clave) : null
    },
    setItem: (clave, valor) => {
      if (fallaAl === 'guardar') throw new DOMException('Sin espacio', 'QuotaExceededError')
      datos.set(clave, valor)
    },
  }
}

describe('planReducer', () => {
  test('agregar guarda solo los datos que usa el plan, sin duplicar', () => {
    const plan = planReducer(planVacio(), { tipo: 'agregar', entrenamiento: { ...tabata, resumen: 'Intervalos.', nivel: 'intermedio' } })
    expect(plan.entrenamientos).toEqual([tabata])

    expect(planReducer(plan, { tipo: 'agregar', entrenamiento: tabata })).toBe(plan)
  })

  test('quitar saca solo ese entrenamiento', () => {
    const plan = planReducer(conPlan(tabata, carrera), { tipo: 'quitar', id: 'tabata-express' })
    expect(plan.entrenamientos).toEqual([carrera])
  })

  test('registrar guarda la sesión con la fecha recibida (ahora) y una copia de los datos del entrenamiento', () => {
    const ahora = new Date('2026-12-09T15:30:00Z')
    const antes = conPlan(tabata)
    const plan = planReducer(antes, { tipo: 'registrar', id: 'tabata-express', ahora })

    expect(plan.sesiones).toEqual([sesion(tabata, '2026-12-09T15:30:00.000Z')])
    expect(antes.sesiones).toEqual([])
  })

  test('registrar un entrenamiento que no está en el plan no cambia nada', () => {
    const plan = conPlan(tabata)
    expect(planReducer(plan, { tipo: 'registrar', id: 'carrera-suave', ahora: new Date() })).toBe(plan)
  })

  test('vaciar quita los entrenamientos y conserva el historial de sesiones', () => {
    const plan = { ...conPlan(tabata, carrera), sesiones: [sesion(tabata, '2026-12-09T15:30:00.000Z')] }
    expect(planReducer(plan, { tipo: 'vaciar' })).toEqual({ ...plan, entrenamientos: [] })
  })

  test('una acción desconocida es un error del programa, no se ignora', () => {
    expect(() => planReducer(planVacio(), { tipo: 'borrar' })).toThrow('Acción desconocida del plan: borrar')
  })
})

describe('inicioDeSemana: de lunes a domingo, en hora de Chile', () => {
  test.each([
    // Verano (UTC−3): el lunes a las 00:00 en Chile ya es lunes 03:00 en UTC
    ['domingo 6 de diciembre, 23:59:59 en Chile (ya es lunes en UTC)', '2026-12-07T02:59:59Z', '2026-11-30'],
    ['lunes 7 de diciembre, 00:00 en Chile', '2026-12-07T03:00:00Z', '2026-12-07'],
    ['miércoles 9 de diciembre, a mediodía', '2026-12-09T15:00:00Z', '2026-12-07'],
    ['domingo 13 de diciembre, 23:59:59 en Chile', '2026-12-14T02:59:59Z', '2026-12-07'],
    // Invierno (UTC−4)
    ['domingo 5 de julio, 23:59:59 en Chile', '2026-07-06T03:59:59Z', '2026-06-29'],
    ['lunes 6 de julio, 00:00 en Chile', '2026-07-06T04:00:00Z', '2026-07-06'],
    // La semana del 30 de marzo cruza el fin del horario de verano (4 de abril, 24:00 → 23:00)
    ['lunes 30 de marzo, 00:00 en Chile (UTC−3)', '2026-03-30T03:00:00Z', '2026-03-30'],
    ['domingo 5 de abril, 23:00 en Chile (con UTC−3 fijo sería lunes)', '2026-04-06T03:00:00Z', '2026-03-30'],
    ['domingo 5 de abril, 23:59:59 en Chile (UTC−4)', '2026-04-06T03:59:59Z', '2026-03-30'],
    ['lunes 6 de abril, 00:00 en Chile (UTC−4)', '2026-04-06T04:00:00Z', '2026-04-06'],
    // Una semana que cruza el año
    ['jueves 31 de diciembre', '2026-12-31T20:00:00Z', '2026-12-28'],
    ['domingo 3 de enero de 2027', '2027-01-03T20:00:00Z', '2026-12-28'],
  ])('%s → semana del %#', (_caso, instante, lunes) => {
    expect(inicioDeSemana(new Date(instante))).toBe(lunes)
  })

  test.each(['UTC', 'Asia/Tokyo'])('no depende de la zona horaria del equipo (%s)', (zona) => {
    const original = process.env.TZ
    process.env.TZ = zona
    try {
      expect(inicioDeSemana(new Date('2026-12-07T02:59:59Z'))).toBe('2026-11-30')
      expect(inicioDeSemana(new Date('2026-12-07T03:00:00Z'))).toBe('2026-12-07')
    } finally {
      process.env.TZ = original
    }
  })
})

describe('progresoSemanal', () => {
  test('suma las sesiones, los minutos y las calorías de la semana de ahora, sin las de otras semanas', () => {
    const sesiones = [
      sesion(tabata, '2026-12-07T02:59:59.000Z'), // Domingo 6 en Chile: semana anterior
      sesion(tabata, '2026-12-07T03:00:00.000Z'), // Lunes 7, 00:00
      sesion(carrera, '2026-12-10T12:00:00.000Z'),
      sesion(carrera, '2026-12-14T02:59:59.000Z'), // Domingo 13, 23:59:59
      sesion(tabata, '2026-12-14T03:00:00.000Z'), // Lunes 14: semana siguiente
    ]

    expect(progresoSemanal(sesiones, new Date('2026-12-09T15:00:00Z'))).toEqual({ semana: '2026-12-07', sesiones: 3, minutos: 80, calorias: 680 })
  })

  test('cuenta una sesión de un entrenamiento que ya no está en el plan: la sesión guarda sus propios datos', () => {
    const plan = planReducer(planReducer(conPlan(tabata), { tipo: 'registrar', id: 'tabata-express', ahora: new Date('2026-12-08T12:00:00Z') }), { tipo: 'quitar', id: 'tabata-express' })

    expect(plan.entrenamientos).toEqual([])
    expect(progresoSemanal(plan.sesiones, new Date('2026-12-09T15:00:00Z'))).toEqual({ semana: '2026-12-07', sesiones: 1, minutos: 20, calorias: 180 })
  })

  test('sin sesiones esta semana, todo en cero', () => {
    expect(progresoSemanal([], new Date('2026-12-09T15:00:00Z'))).toEqual({ semana: '2026-12-07', sesiones: 0, minutos: 0, calorias: 0 })
  })
})

describe('cargarPlan y guardarPlan (localStorage con versión)', () => {
  const guardado = { version: VERSION_PLAN, entrenamientos: [tabata], sesiones: [sesion(tabata, '2026-12-09T15:30:00.000Z')] }

  test('guardar y volver a cargar devuelve el mismo plan, con su versión', () => {
    const almacen = almacenFalso()
    guardarPlan(guardado, almacen)

    expect(JSON.parse(almacen.datos.get(CLAVE_PLAN))).toEqual(guardado)
    expect(cargarPlan(almacen)).toEqual(guardado)
  })

  test('sin nada guardado empieza vacío, sin registrar un fallo', () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    expect(cargarPlan(almacenFalso())).toEqual(planVacio())
    expect(espia).not.toHaveBeenCalled()
  })

  test.each([
    ['un texto que no se puede leer', '{"version":1,'],
    ['otra versión', JSON.stringify({ ...guardado, version: 2 })],
    ['sin versión', JSON.stringify({ entrenamientos: [], sesiones: [] })],
    ['null', 'null'],
    ['entrenamientos que no son una lista', JSON.stringify({ ...guardado, entrenamientos: {} })],
    ['sesiones que no son una lista', JSON.stringify({ ...guardado, sesiones: null })],
    ['un entrenamiento sin título', JSON.stringify({ ...guardado, entrenamientos: [{ ...tabata, titulo: '' }] })],
    ['una duración negativa', JSON.stringify({ ...guardado, entrenamientos: [{ ...tabata, duracionMinutos: -20 }] })],
    ['calorías con decimales', JSON.stringify({ ...guardado, entrenamientos: [{ ...tabata, caloriasTotales: 1.5 }] })],
    ['una sesión con una fecha inválida', JSON.stringify({ ...guardado, sesiones: [{ ...guardado.sesiones[0], fecha: 'ayer' }] })],
    ['una sesión sin minutos', JSON.stringify({ ...guardado, sesiones: [{ ...guardado.sesiones[0], minutos: 0 }] })],
  ])('guardado con %s: vuelve a un plan vacío y registra el fallo', (_caso, texto) => {
    const espia = jest.spyOn(registro, 'registrarFallo')

    expect(cargarPlan(almacenFalso({ [CLAVE_PLAN]: texto }))).toEqual(planVacio())
    expect(espia).toHaveBeenCalledWith('Leer el plan guardado', expect.any(Error))
  })

  test('si el navegador no deja leer el almacenamiento, empieza vacío', () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    expect(cargarPlan(almacenFalso({}, { fallaAl: 'leer' }))).toEqual(planVacio())
    expect(espia).toHaveBeenCalledWith('Leer el plan guardado', expect.objectContaining({ name: 'SecurityError' }))
  })

  test('si no se puede guardar (sin espacio), registra el fallo y la app sigue', () => {
    const espia = jest.spyOn(registro, 'registrarFallo')
    expect(() => guardarPlan(guardado, almacenFalso({}, { fallaAl: 'guardar' }))).not.toThrow()
    expect(espia).toHaveBeenCalledWith('Guardar el plan', expect.objectContaining({ name: 'QuotaExceededError' }))
  })

  test('sin almacén indicado usa el localStorage del navegador', () => {
    guardarPlan(guardado)
    expect(JSON.parse(localStorage.getItem(CLAVE_PLAN))).toEqual(guardado)
    expect(cargarPlan()).toEqual(guardado)
  })
})
