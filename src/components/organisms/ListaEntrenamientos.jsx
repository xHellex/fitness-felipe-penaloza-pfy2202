import Esqueleto from '../atoms/Esqueleto.jsx'
import TarjetaEntrenamiento from '../molecules/TarjetaEntrenamiento.jsx'

// Una columna en el teléfono, dos en tablet y tres en escritorio
const grilla = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

/** Grilla de entrenamientos. Solo props: no sabe de dónde vienen los datos. */
export default function ListaEntrenamientos({ entrenamientos, busqueda, origen }) {
  return (
    <ul aria-label="Entrenamientos" className={grilla}>
      {entrenamientos.map((entrenamiento) => (
        <li key={entrenamiento.id} className="flex">
          <TarjetaEntrenamiento entrenamiento={entrenamiento} busqueda={busqueda} origen={origen} />
        </li>
      ))}
    </ul>
  )
}

/** Lo que ocupa la lista mientras carga por primera vez. */
export function EsqueletoLista() {
  return (
    <div className={grilla}>
      {Array.from({ length: 6 }, (_, indice) => <Esqueleto key={indice} className="h-52 w-full rounded-2xl" />)}
    </div>
  )
}
