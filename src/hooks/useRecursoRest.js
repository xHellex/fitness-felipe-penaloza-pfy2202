import { useEffect, useEffectEvent, useState } from 'react'
import { registrarErrorApi } from '../services/mensajes.js'

/**
 * Estado de un recurso REST de una vista: { datos, error, cargando, actualizando, recargar }.
 *
 * - clave identifica el recurso (por ejemplo, "entrenamiento:tabata-express"). Si cambia, se pide de nuevo.
 *   Con clave null no se pide nada (el encabezado del detalle que ya trae los datos de la lista).
 * - cargando: primera carga, sin nada que mostrar. actualizando: se recarga con datos a la vista.
 * - conservarDatos: al cambiar de clave se siguen mostrando los datos anteriores, con actualizando,
 *   hasta que llegan los nuevos (cambiar de categoría en la lista). Si la nueva clave falla, no se
 *   dejan a la vista los datos de la clave anterior.
 * - Si una recarga de la misma clave falla, se conservan los datos junto al error.
 * - Al salir de la vista o cambiar de clave, la petición pendiente se cancela con AbortController.
 */
export function useRecursoRest(clave, cargar, { conservarDatos = false } = {}) {
  const [version, setVersion] = useState(0)
  const [resultado, setResultado] = useState({ clave: null, version: -1, datos: null, error: null })

  // Siempre la versión más reciente de cargar, sin que el efecto dependa de ella
  const pedir = useEffectEvent((signal) => cargar(signal))

  useEffect(() => {
    if (clave === null) return undefined
    const control = new AbortController()

    pedir(control.signal).then(
      (datos) => setResultado({ clave, version, datos, error: null }),
      (error) => {
        // Se canceló a propósito: no es un error
        if (error.name === 'AbortError') return
        registrarErrorApi(`Cargar ${clave}`, error)
        setResultado((previo) => ({ clave, version, datos: previo.clave === clave ? previo.datos : null, error }))
      },
    )

    return () => control.abort()
  }, [clave, version])

  const mismoRecurso = resultado.clave === clave
  const pendiente = clave !== null && (!mismoRecurso || resultado.version !== version)
  const datos = mismoRecurso || conservarDatos ? resultado.datos : null

  return {
    datos,
    error: pendiente ? null : resultado.error,
    cargando: pendiente && datos === null,
    actualizando: pendiente && datos !== null,
    recargar: () => setVersion((v) => v + 1),
  }
}
