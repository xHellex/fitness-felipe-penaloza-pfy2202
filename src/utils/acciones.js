/**
 * Única fuente de los textos y estados de las acciones sobre un entrenamiento. BotonAccion los
 * muestra y las pruebas (de Jest y de Cypress) los buscan por estos mismos textos.
 * soloIcono: el botón muestra solo el ícono, y su nombre accesible es el texto más el entrenamiento.
 */
export const ACCIONES = {
  agregar: { texto: 'Agregar al plan', icono: 'mas', variante: 'primario' },
  enPlan: { texto: 'En tu plan', icono: 'check', variante: 'secundario', deshabilitado: true },
  registrar: { texto: 'Registrar sesión', icono: 'check', variante: 'exito' },
  quitar: { texto: 'Quitar del plan', icono: 'basura', variante: 'secundario', soloIcono: true },
}

/** Nombre accesible de un botón de solo ícono: "Quitar del plan: Tabata express". */
export const etiquetaAccion = (accion, nombre) => `${ACCIONES[accion].texto}: ${nombre}`
