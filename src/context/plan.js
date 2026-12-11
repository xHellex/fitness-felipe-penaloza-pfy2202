import { esEnteroNoNegativo, esEnteroPositivo, esTexto } from '../services/validacion.js'
import { registrarFallo } from '../utils/registro.js'

/**
 * El plan de entrenamiento: funciones puras (sin React, sin la hora del sistema) y su guardado.
 *
 * Plan: { version, entrenamientos: [{ id, titulo, duracionMinutos, caloriasTotales }], sesiones: [...] }
 * Cada sesión guarda una copia de los datos del entrenamiento (titulo, minutos, calorias) y su fecha:
 * el historial y el progreso no cambian si después el entrenamiento se quita del plan.
 */

export const CLAVE_PLAN = 'pulso:plan'
// Subirla cuando cambie la forma guardada: un plan de otra versión se descarta en vez de leerse mal
export const VERSION_PLAN = 1

export const planVacio = () => ({ version: VERSION_PLAN, entrenamientos: [], sesiones: [] })

/** Reducer del plan. registrar recibe ahora en la acción: el reducer no lee el reloj. */
export function planReducer(plan, accion) {
  switch (accion.tipo) {
    case 'agregar': {
      const { id, titulo, duracionMinutos, caloriasTotales } = accion.entrenamiento
      if (plan.entrenamientos.some((entrenamiento) => entrenamiento.id === id)) return plan
      return { ...plan, entrenamientos: [...plan.entrenamientos, { id, titulo, duracionMinutos, caloriasTotales }] }
    }
    case 'quitar':
      return { ...plan, entrenamientos: plan.entrenamientos.filter((entrenamiento) => entrenamiento.id !== accion.id) }
    case 'registrar': {
      const entrenamiento = plan.entrenamientos.find(({ id }) => id === accion.id)
      if (!entrenamiento) return plan
      const sesion = {
        entrenamientoId: entrenamiento.id,
        titulo: entrenamiento.titulo,
        minutos: entrenamiento.duracionMinutos,
        calorias: entrenamiento.caloriasTotales,
        fecha: accion.ahora.toISOString(),
      }
      return { ...plan, sesiones: [...plan.sesiones, sesion] }
    }
    case 'vaciar':
      return { ...plan, entrenamientos: [] }
    default:
      throw new Error(`Acción desconocida del plan: ${accion.tipo}`)
  }
}

// Fecha y día de la semana en Chile, sin depender de la zona horaria del equipo
const fechaEnChile = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric' })
const DIAS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** El lunes de la semana (de lunes a domingo, en hora de Chile) de un instante, como "2026-12-07". */
export function inicioDeSemana(instante) {
  const partes = Object.fromEntries(fechaEnChile.formatToParts(instante).map(({ type, value }) => [type, value]))
  // Se resta sobre la fecha del calendario (en UTC, sin horario de verano): solo se cuentan días
  const lunes = new Date(Date.UTC(Number(partes.year), Number(partes.month) - 1, Number(partes.day) - DIAS.indexOf(partes.weekday)))
  return lunes.toISOString().slice(0, 10)
}

/** Sesiones, minutos y calorías de la semana de ahora. */
export function progresoSemanal(sesiones, ahora) {
  const semana = inicioDeSemana(ahora)
  const deLaSemana = sesiones.filter((sesion) => inicioDeSemana(new Date(sesion.fecha)) === semana)
  return {
    semana,
    sesiones: deLaSemana.length,
    minutos: deLaSemana.reduce((total, sesion) => total + sesion.minutos, 0),
    calorias: deLaSemana.reduce((total, sesion) => total + sesion.calorias, 0),
  }
}

const esEntrenamientoDelPlan = (entrenamiento) =>
  esTexto(entrenamiento?.id) && esTexto(entrenamiento.titulo) && esEnteroPositivo(entrenamiento.duracionMinutos) && esEnteroNoNegativo(entrenamiento.caloriasTotales)

const esSesion = (sesion) =>
  esTexto(sesion?.entrenamientoId) && esTexto(sesion.titulo) && esEnteroPositivo(sesion.minutos) && esEnteroNoNegativo(sesion.calorias) &&
  esTexto(sesion.fecha) && !Number.isNaN(Date.parse(sesion.fecha))

/**
 * Lee el plan guardado. Si no se puede leer, es de otra versión o tiene otra forma, empieza vacío
 * (y lo registra): un dato dañado nunca rompe la app. almacen: localStorage, o uno falso en las pruebas.
 */
export function cargarPlan(almacen) {
  try {
    // Dentro del try: con el almacenamiento bloqueado, el solo hecho de leer localStorage lanza un error
    const texto = (almacen ?? globalThis.localStorage).getItem(CLAVE_PLAN)
    if (texto === null) return planVacio()
    const plan = JSON.parse(texto)
    if (plan?.version !== VERSION_PLAN) throw new Error(`El plan guardado es de otra versión: ${plan?.version}`)
    const { entrenamientos, sesiones } = plan
    if (!Array.isArray(entrenamientos) || !entrenamientos.every(esEntrenamientoDelPlan) || !Array.isArray(sesiones) || !sesiones.every(esSesion)) {
      throw new Error('El plan guardado no tiene la forma esperada')
    }
    return { version: VERSION_PLAN, entrenamientos, sesiones }
  } catch (error) {
    registrarFallo('Leer el plan guardado', error)
    return planVacio()
  }
}

/** Guarda el plan. Si no se puede (sin espacio o bloqueado), lo registra y la app sigue con el plan en memoria. */
export function guardarPlan(plan, almacen) {
  try {
    ;(almacen ?? globalThis.localStorage).setItem(CLAVE_PLAN, JSON.stringify(plan))
  } catch (error) {
    registrarFallo('Guardar el plan', error)
  }
}
