/**
 * Categorías y niveles con el nombre que ve la persona. La API usa los id; los datos del mock
 * toman de aquí la misma lista de categorías, así no hay dos listas que mantener.
 */
export const CATEGORIAS = [
  { id: 'cardio', nombre: 'Cardio' },
  { id: 'fuerza', nombre: 'Fuerza' },
  { id: 'hiit', nombre: 'HIIT' },
  { id: 'flexibilidad', nombre: 'Flexibilidad' },
  { id: 'movilidad', nombre: 'Movilidad' },
  { id: 'natacion', nombre: 'Natación' },
]

const NIVELES = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' }

/** El nombre de una categoría, o el mismo id si no está en el catálogo. */
export const nombreCategoria = (id) => CATEGORIAS.find((categoria) => categoria.id === id)?.nombre ?? id

export const nombreNivel = (id) => NIVELES[id] ?? id
