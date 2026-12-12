/**
 * Detalle de cada entrenamiento para la API GraphQL simulada, con el mismo id que la lista REST.
 * Cada ejercicio es por repeticiones o por tiempo: exactamente uno de los dos campos tiene valor.
 * caloriasTotales no se guarda aquí: el handler lo calcula como la suma, así nunca se desalinea.
 */
const porRepeticiones = (nombre, series, repeticiones, descansoSegundos, calorias, musculos) => ({
  nombre, series, repeticiones, duracionSegundos: null, descansoSegundos, calorias, musculos,
})

const porTiempo = (nombre, series, duracionSegundos, descansoSegundos, calorias, musculos) => ({
  nombre, series, repeticiones: null, duracionSegundos, descansoSegundos, calorias, musculos,
})

const detalle = (descripcion, equipamiento, ejercicios) => ({ descripcion, equipamiento, ejercicios })

export const detalles = {
  'carrera-suave': detalle(
    'Un trote sin apuro: deberías poder conversar mientras corres. Ideal para sumar kilómetros sin cansarte de más.',
    ['Zapatillas de running'],
    [
      porTiempo('Caminata de calentamiento', 1, 300, 0, 25, ['piernas']),
      porTiempo('Trote continuo', 1, 1200, 0, 230, ['piernas', 'glúteos']),
      porTiempo('Caminata de vuelta a la calma', 1, 300, 0, 20, ['piernas']),
    ],
  ),
  'intervalos-bicicleta': detalle(
    'Alterna bloques de pedaleo fuerte con pedaleo suave para mejorar la resistencia.',
    ['Bicicleta o bicicleta estática'],
    [
      porTiempo('Pedaleo suave', 1, 300, 0, 40, ['piernas']),
      porTiempo('Intervalo intenso', 6, 60, 90, 180, ['cuádriceps', 'glúteos']),
      porTiempo('Pedaleo de recuperación', 1, 300, 0, 35, ['piernas']),
    ],
  ),
  'tren-superior': detalle(
    'Trabaja pecho, espalda y brazos combinando mancuernas y el peso del cuerpo.',
    ['Mancuernas', 'Banco o silla firme'],
    [
      porRepeticiones('Flexiones de brazos', 3, 12, 60, 45, ['pecho', 'tríceps']),
      porRepeticiones('Remo con mancuerna', 3, 10, 60, 40, ['espalda', 'bíceps']),
      porRepeticiones('Press de hombros', 3, 10, 60, 35, ['hombros']),
      porTiempo('Plancha', 3, 45, 30, 20, ['abdomen']),
    ],
  ),
  'piernas-gluteos': detalle(
    'Sentadillas, zancadas y peso muerto para fortalecer el tren inferior. Cuida la técnica antes de subir el peso.',
    ['Mancuernas', 'Barra (opcional)'],
    [
      porRepeticiones('Sentadilla con mancuernas', 4, 12, 90, 70, ['cuádriceps', 'glúteos']),
      porRepeticiones('Zancadas alternas', 3, 10, 60, 50, ['cuádriceps', 'glúteos']),
      porRepeticiones('Peso muerto rumano', 4, 10, 90, 60, ['isquiotibiales', 'glúteos']),
      porRepeticiones('Elevación de talones', 3, 15, 45, 20, ['gemelos']),
    ],
  ),
  'cuerpo-completo': detalle(
    'Un circuito sencillo que pasa por todo el cuerpo. Buen punto de partida si recién empiezas.',
    ['Mancuernas livianas', 'Colchoneta'],
    [
      porRepeticiones('Sentadilla', 3, 12, 45, 40, ['cuádriceps', 'glúteos']),
      porRepeticiones('Press de pecho en el suelo', 3, 10, 45, 30, ['pecho', 'tríceps']),
      porRepeticiones('Remo inclinado', 3, 10, 45, 30, ['espalda']),
      porTiempo('Puente de glúteos', 3, 30, 30, 15, ['glúteos']),
    ],
  ),
  'tabata-express': detalle(
    'Ocho rondas de 20 segundos al máximo con 10 segundos de descanso. Corto, pero exigente.',
    ['Colchoneta'],
    [
      porTiempo('Sentadilla con salto', 8, 20, 10, 60, ['cuádriceps', 'glúteos']),
      porTiempo('Escaladores', 8, 20, 10, 55, ['abdomen', 'hombros']),
    ],
  ),
  'hiit-quema-total': detalle(
    'Intervalos cortos de saltos, burpees y escaladores para subir las pulsaciones.',
    ['Colchoneta'],
    [
      porRepeticiones('Burpees', 4, 10, 40, 70, ['cuerpo completo']),
      porTiempo('Saltos de tijera', 4, 40, 20, 45, ['piernas', 'hombros']),
      porTiempo('Escaladores', 4, 30, 30, 40, ['abdomen']),
    ],
  ),
  'yoga-flexibilidad': detalle(
    'Posturas suaves para estirar la espalda y la parte posterior de las piernas. Respira lento en cada una.',
    ['Mat de yoga'],
    [
      porTiempo('Respiración y movilidad suave', 1, 300, 0, 12, ['espalda']),
      porTiempo('Perro boca abajo', 4, 60, 30, 18, ['isquiotibiales', 'hombros']),
      porTiempo('Guerrero II', 4, 60, 30, 22, ['piernas', 'caderas']),
      porTiempo('Pinza sentada', 4, 90, 30, 18, ['isquiotibiales', 'espalda']),
      porTiempo('Postura de la paloma', 4, 90, 30, 16, ['caderas', 'glúteos']),
      porTiempo('Postura del niño', 1, 300, 0, 8, ['espalda']),
    ],
  ),
  // Sin ejercicios cargados todavía: es el estado vacío del detalle
  'estiramientos-oficina': detalle(
    'Una pausa para cuello, hombros y espalda. Estamos preparando sus ejercicios.',
    [],
    [],
  ),
  'movilidad-caderas': detalle(
    'Rotaciones y aperturas para que las caderas y la columna se muevan con más libertad.',
    ['Colchoneta'],
    [
      porRepeticiones('Círculos de cadera', 3, 10, 20, 14, ['caderas']),
      porRepeticiones('Gato y vaca', 3, 12, 20, 12, ['columna']),
      porRepeticiones('Rotación torácica en cuadrupedia', 3, 10, 20, 12, ['columna', 'hombros']),
      porTiempo('Postura del pichón', 3, 60, 20, 12, ['caderas', 'glúteos']),
    ],
  ),
}
