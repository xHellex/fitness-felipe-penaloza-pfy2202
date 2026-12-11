import { Link } from 'react-router'
import { ACCIONES } from '../../utils/acciones.js'
import { nombreCategoria, nombreNivel } from '../../utils/catalogo.js'
import { formatearMinutos } from '../../utils/formato.js'
import Icono from '../atoms/Icono.jsx'
import Insignia from '../atoms/Insignia.jsx'

/**
 * Entrenamiento de la lista: título, duración, categoría y nivel. Toda la tarjeta es un enlace.
 * El enlace lleva los datos de la tarjeta en location.state: el encabezado del detalle se muestra
 * al instante, sin volver a pedirlos (también al recargar: location.state vive en history.state).
 * busqueda: query string que se lleva al detalle (modo demostración).
 * origen: query string de la lista (el filtro), para que "Volver" regrese a la misma lista.
 * enPlan: muestra la insignia "En tu plan", de solo lectura. Se agrega desde el detalle, que tiene las calorías.
 */
export default function TarjetaEntrenamiento({ entrenamiento, busqueda = '', origen = '', enPlan = false }) {
  const { id, titulo, categoria, duracionMinutos, nivel, resumen } = entrenamiento

  return (
    <article data-testid="tarjeta-entrenamiento" className="group relative flex w-full flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-md">
      <div className="flex flex-wrap gap-1.5">
        <Insignia tono="pulso">{nombreCategoria(categoria)}</Insignia>
        <Insignia>{nombreNivel(nivel)}</Insignia>
        {enPlan && (
          <Insignia tono="exito">
            <Icono nombre={ACCIONES.enPlan.icono} className="size-3.5" />
            {ACCIONES.enPlan.texto}
          </Insignia>
        )}
      </div>
      <h2 className="text-xl font-bold text-slate-900">
        {/* La clase after:inset-0 extiende el área del enlace a toda la tarjeta */}
        <Link
          to={{ pathname: `/entrenamientos/${encodeURIComponent(id)}`, search: busqueda }}
          state={{ entrenamiento, origen }}
          className="no-underline after:absolute after:inset-0 group-hover:text-pulso-700"
        >
          {titulo}
        </Link>
      </h2>
      <p className="text-sm text-slate-600">{resumen}</p>
      <p className="mt-auto flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <Icono nombre="reloj" className="size-4" /> {formatearMinutos(duracionMinutos)}
      </p>
    </article>
  )
}
