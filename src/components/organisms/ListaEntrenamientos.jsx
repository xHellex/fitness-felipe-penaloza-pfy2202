import Esqueleto from '../atoms/Esqueleto.jsx'
import TarjetaEntrenamiento from '../molecules/TarjetaEntrenamiento.jsx'

// Una columna en el teléfono, dos en tablet y tres en escritorio
const grilla = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

/** Grilla de entrenamientos. Solo props: no sabe de dónde vienen los datos. idsEnPlan: los que llevan "En tu plan". */
export default function ListaEntrenamientos({ entrenamientos, busqueda, origen, idsEnPlan = [] }) {
  return (
    <ul aria-label="Entrenamientos" className={grilla}>
      {entrenamientos.map((entrenamiento) => (
        <li key={entrenamiento.id} className="flex">
          <TarjetaEntrenamiento entrenamiento={entrenamiento} busqueda={busqueda} origen={origen} enPlan={idsEnPlan.includes(entrenamiento.id)} />
        </li>
      ))}
    </ul>
  )
}

const TEXTO_CARGANDO = 'Cargando entrenamientos…'

/** La primera carga de la lista: un estado con nombre y texto visible, y bloques grises que no se anuncian. */
export function EsqueletoLista() {
  return (
    <div role="status" aria-label={TEXTO_CARGANDO} className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-slate-600">{TEXTO_CARGANDO}</p>
      <div className={grilla}>
        {Array.from({ length: 6 }, (_, indice) => <Esqueleto key={indice} className="h-52 w-full rounded-2xl" />)}
      </div>
    </div>
  )
}
