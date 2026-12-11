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
