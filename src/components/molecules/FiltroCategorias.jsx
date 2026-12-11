import { useId } from 'react'
import Icono from '../atoms/Icono.jsx'

/**
 * Filtros de la lista. Solo presentación: el estado vive en la página
 * (la categoría en la URL y el texto de búsqueda en useState).
 */
export default function FiltroCategorias({ categorias, categoria, onCategoria, texto, onTexto }) {
  const idCategoria = useId()
  const idTexto = useId()

  return (
    <form role="search" onSubmit={(evento) => evento.preventDefault()} className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
      <div>
        <label htmlFor={idCategoria} className="mb-1 block text-sm font-semibold text-slate-700">Categoría</label>
        <select id={idCategoria} value={categoria} onChange={(evento) => onCategoria(evento.target.value)} className="control">
          <option value="">Todas</option>
          {categorias.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={idTexto} className="mb-1 block text-sm font-semibold text-slate-700">Buscar por título</label>
        <div className="flex gap-2">
          <input id={idTexto} type="search" value={texto} onChange={(evento) => onTexto(evento.target.value)} placeholder="Ej.: tabata, yoga" className="control" />
          {texto && (
            <button type="button" onClick={() => onTexto('')} aria-label="Borrar la búsqueda" className="btn btn-secundario px-2">
              <Icono nombre="cerrar" />
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
