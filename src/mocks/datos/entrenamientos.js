import { CATEGORIAS as CATALOGO } from '../../utils/catalogo.js'

/**
 * Entrenamientos de la API REST simulada: lo que muestra la lista (título, duración, categoría
 * y nivel). El detalle (ejercicios, repeticiones y calorías) vive en la API GraphQL, con el mismo id.
 * "natacion" es una categoría válida sin entrenamientos, para el estado vacío.
 */
export const CATEGORIAS = CATALOGO.map((categoria) => categoria.id)
export const NIVELES = ['principiante', 'intermedio', 'avanzado']

const entrenamiento = (id, titulo, categoria, duracionMinutos, nivel, resumen) => ({
  id, titulo, categoria, duracionMinutos, nivel, resumen,
})

export const entrenamientos = [
  entrenamiento('carrera-suave', 'Carrera suave', 'cardio', 30, 'principiante', 'Trote continuo a ritmo de conversación para sumar base aeróbica.'),
  entrenamiento('intervalos-bicicleta', 'Intervalos en bicicleta', 'cardio', 40, 'intermedio', 'Bloques de pedaleo intenso con recuperación activa.'),
  entrenamiento('tren-superior', 'Fuerza de tren superior', 'fuerza', 45, 'intermedio', 'Pecho, espalda y brazos con mancuernas y peso corporal.'),
  entrenamiento('piernas-gluteos', 'Piernas y glúteos', 'fuerza', 50, 'avanzado', 'Sentadillas, zancadas y peso muerto para el tren inferior.'),
  entrenamiento('cuerpo-completo', 'Cuerpo completo con mancuernas', 'fuerza', 40, 'principiante', 'Un circuito sencillo para trabajar todo el cuerpo.'),
  entrenamiento('tabata-express', 'Tabata express', 'hiit', 20, 'avanzado', 'Ocho rondas de 20 segundos al máximo y 10 de descanso.'),
  entrenamiento('hiit-quema-total', 'HIIT quema total', 'hiit', 25, 'intermedio', 'Saltos, burpees y escaladores en intervalos cortos.'),
  entrenamiento('yoga-flexibilidad', 'Yoga para la flexibilidad', 'flexibilidad', 35, 'principiante', 'Posturas suaves para estirar la cadena posterior.'),
  entrenamiento('estiramientos-oficina', 'Estiramientos de oficina', 'flexibilidad', 15, 'principiante', 'Una pausa para cuello, hombros y espalda.'),
  entrenamiento('movilidad-caderas', 'Movilidad de caderas y columna', 'movilidad', 20, 'intermedio', 'Rotaciones y aperturas para moverse mejor.'),
]
