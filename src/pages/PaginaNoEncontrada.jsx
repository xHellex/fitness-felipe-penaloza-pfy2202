import { Link } from 'react-router'
import { useTituloPagina } from '../hooks/useTituloPagina.js'

/** Ruta que no existe. */
export default function PaginaNoEncontrada() {
  useTituloPagina('Página no encontrada')

  return (
    <div className="flex flex-col gap-4">
      <h1 tabIndex={-1} className="text-3xl font-bold">No encontramos esta página</h1>
      <p className="text-slate-700">Puede que el enlace esté incompleto o que la página ya no exista.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primario">Ir al inicio</Link>
        <Link to="/entrenamientos" className="btn btn-secundario">Ver entrenamientos</Link>
      </div>
    </div>
  )
}
