/** Formatos para mostrar duraciones y calorías. */
const numero = new Intl.NumberFormat('es-CL')

/** 45 → "45 min"; 60 → "1 h"; 75 → "1 h 15 min". */
export function formatearMinutos(minutos) {
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return resto ? `${horas} h ${resto} min` : `${horas} h`
}

/** 45 → "45 s"; 300 → "5 min"; 90 → "1 min 30 s". */
export function formatearSegundos(segundos) {
  if (segundos < 60) return `${segundos} s`
  const minutos = Math.floor(segundos / 60)
  const resto = segundos % 60
  return resto ? `${minutos} min ${resto} s` : `${minutos} min`
}

/** 1250 → "1.250 kcal". */
export const formatearCalorias = (kcal) => `${numero.format(kcal)} kcal`

/** "3 series", "1 serie": la palabra en singular o plural según la cantidad. */
export const contar = (cantidad, singular, plural) => `${cantidad} ${cantidad === 1 ? singular : plural}`

/** "  Glúteos " → "gluteos": para buscar sin importar mayúsculas ni tildes. */
export const normalizarTexto = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

const fechaHoraChile = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
// Las fechas de la semana son días del calendario ("2026-12-07"): se leen en UTC para no correrse de día
const diaDelCalendario = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
const sinComa = (texto) => texto.replace(',', '')

/** "2026-12-07T02:59:00.000Z" → "domingo 6 de diciembre, 23:59" (en hora de Chile). */
export const formatearFecha = (fechaIso) => sinComa(fechaHoraChile.format(new Date(fechaIso)))

/** "2026-12-07" → "del lunes 7 al domingo 13 de diciembre"; si cruza de mes, con los dos meses. */
export function formatearSemana(lunesIso) {
  const lunes = new Date(`${lunesIso}T00:00:00Z`)
  const domingo = new Date(lunes.getTime() + 6 * 24 * 60 * 60 * 1000)
  const [desde, hasta] = [lunes, domingo].map((dia) => sinComa(diaDelCalendario.format(dia)))
  const mismoMes = lunes.getUTCMonth() === domingo.getUTCMonth()
  return `del ${mismoMes ? desde.replace(/ de .*$/, '') : desde} al ${hasta}`
}
