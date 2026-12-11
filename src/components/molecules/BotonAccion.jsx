import { ACCIONES, etiquetaAccion } from '../../utils/acciones.js'
import Boton from '../atoms/Boton.jsx'
import Icono from '../atoms/Icono.jsx'

/**
 * Botón de una acción sobre un entrenamiento. Los textos, el ícono y si está deshabilitado salen
 * de ACCIONES (utils/acciones.js): ningún componente escribe estos textos por su cuenta.
 * nombre: el entrenamiento; da el nombre accesible a los botones de solo ícono.
 */
export default function BotonAccion({ accion, nombre, onClick }) {
  const { texto, icono, variante, deshabilitado = false, soloIcono = false } = ACCIONES[accion]

  if (soloIcono) {
    return (
      <Boton variante={variante} onClick={onClick} disabled={deshabilitado} aria-label={etiquetaAccion(accion, nombre)} title={texto} className="px-2">
        <Icono nombre={icono} />
      </Boton>
    )
  }

  return (
    <Boton variante={variante} onClick={onClick} disabled={deshabilitado}>
      <Icono nombre={icono} />
      {texto}
    </Boton>
  )
}
