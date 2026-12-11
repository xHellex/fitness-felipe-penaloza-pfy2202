import { CATEGORIAS, nombreCategoria, nombreNivel } from './catalogo.js'
import { contar, formatearCalorias, formatearFecha, formatearMinutos, formatearSegundos, formatearSemana, normalizarTexto } from './formato.js'

describe('formatos', () => {
  test('minutos: menos de una hora, horas justas y horas con minutos', () => {
    expect([45, 60, 75].map(formatearMinutos)).toEqual(['45 min', '1 h', '1 h 15 min'])
  })

  test('segundos: menos de un minuto, minutos justos y minutos con segundos', () => {
    expect([45, 300, 90].map(formatearSegundos)).toEqual(['45 s', '5 min', '1 min 30 s'])
  })

  test('calorías con separador de miles chileno', () => {
    expect(formatearCalorias(1250)).toBe('1.250 kcal')
    expect(formatearCalorias(0)).toBe('0 kcal')
  })

  test('contar usa el singular solo para 1', () => {
    expect([contar(1, 'serie', 'series'), contar(3, 'serie', 'series'), contar(0, 'serie', 'series')]).toEqual(['1 serie', '3 series', '0 series'])
  })
})

describe('catálogo', () => {
  test('el nombre de cada categoría y nivel, o el id si no está en el catálogo', () => {
    expect(CATEGORIAS.map((categoria) => nombreCategoria(categoria.id))).toEqual(['Cardio', 'Fuerza', 'HIIT', 'Flexibilidad', 'Movilidad', 'Natación'])
    expect(nombreCategoria('boxeo')).toBe('boxeo')
    expect(nombreNivel('intermedio')).toBe('Intermedio')
    expect(nombreNivel('experto')).toBe('experto')
  })
})

describe('fechas en hora de Chile', () => {
  test('formatearFecha muestra el día y la hora de Chile, aunque en UTC ya sea otro día', () => {
    expect(formatearFecha('2026-12-07T02:59:00.000Z')).toBe('domingo 6 de diciembre, 23:59')
    expect(formatearFecha('2026-07-06T04:00:00.000Z')).toBe('lunes 6 de julio, 00:00')
  })

  test('formatearSemana muestra de lunes a domingo, también si la semana cruza el año', () => {
    expect(formatearSemana('2026-12-07')).toBe('del lunes 7 al domingo 13 de diciembre')
    expect(formatearSemana('2026-12-28')).toBe('del lunes 28 de diciembre al domingo 3 de enero')
  })
})

describe('normalizarTexto', () => {
  test('ignora mayúsculas, tildes y espacios de los extremos, para buscar como escribe la persona', () => {
    expect(normalizarTexto('  Glúteos ')).toBe('gluteos')
    expect(normalizarTexto('NATACIÓN')).toBe('natacion')
  })
})
