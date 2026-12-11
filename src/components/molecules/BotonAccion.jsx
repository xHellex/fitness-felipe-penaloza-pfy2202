import { ACCIONES, etiquetaAccion } from '../../utils/acciones.js'
import Boton from '../atoms/Boton.jsx'
import Icono from '../atoms/Icono.jsx'

/**
 * Botón de una acción sobre un entrenamiento. Los textos, el ícono y si está deshabilitado salen
 * de ACCIONES (utils/acciones.js): ningún componente escribe estos textos por su cuenta.
 * nombre: el entrenamiento. El nombre accesible siempre lo incluye ("Registrar sesión: Tabata express"),
 * porque en Mi plan hay un botón igual por fila; empieza con el texto visible, para el control por voz.
 */
export default function BotonAccion({ accion, nombre, onClick }) {
  const { texto, icono, variante, deshabilitado = false, soloIcono = false } = ACCIONES[accion]

  return (
    <Boton
      variante={variante}
      onClick={onClick}
      disabled={deshabilitado}
      aria-label={etiquetaAccion(accion, nombre)}
      title={soloIcono ? texto : undefined}
      className={soloIcono ? 'px-2' : ''}
    >
      <Icono nombre={icono} />
      {!soloIcono && texto}
    </Boton>
  )
}
