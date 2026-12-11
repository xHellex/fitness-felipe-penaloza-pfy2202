import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import Boton from '../components/atoms/Boton.jsx'
import FiltroCategorias from '../components/molecules/FiltroCategorias.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import ListaEntrenamientos, { EsqueletoLista } from '../components/organisms/ListaEntrenamientos.jsx'
import { usePlan } from '../context/contextosPlan.js'
import { useEntrenamientos } from '../hooks/useEntrenamientos.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { CATEGORIAS, nombreCategoria } from '../utils/catalogo.js'
import { normalizarTexto } from '../utils/formato.js'
import { conParametro } from '../utils/parametros.js'

/**
 * Lista de entrenamientos. La categoría vive en la URL (se puede compartir y volver con Atrás) y se
 * filtra en el servidor; la búsqueda por título vive en useState y filtra la lista ya cargada.
 */
export default function PaginaEntrenamientos() {
  const [parametros, setParametros] = useSearchParams()
  const { search } = useLocation()
  const [texto, setTexto] = useState('')
  const categoria = parametros.get('categoria') ?? ''
  const simular = parametros.get('simular') ?? ''
  const consulta = useEntrenamientos({ categoria, simular })
  const idsEnPlan = usePlan().entrenamientos.map(({ id }) => id)
  useTituloPagina('Entrenamientos')

  const elegirCategoria = (valor) => setParametros((previos) => conParametro(previos, 'categoria', valor))

  const buscado = normalizarTexto(texto)
  const visibles = consulta.datos?.filter((entrenamiento) => normalizarTexto(entrenamiento.titulo).includes(buscado)) ?? null
  // Al detalle solo viaja el modo demostración; el filtro va en location.state para volver a la misma lista
  const busquedaDetalle = conParametro(new URLSearchParams(), 'simular', simular).toString()

  let textoVacio = null
  let accionVacio = null
  if (consulta.datos?.length === 0) {
    textoVacio = {
      titulo: categoria ? `Todavía no hay entrenamientos de ${nombreCategoria(categoria)}` : 'Todavía no hay entrenamientos',
      detalle: 'Prueba con otra categoría o vuelve pronto.',
    }
    accionVacio = <Boton variante="secundario" onClick={() => elegirCategoria('')}>Ver todas las categorías</Boton>
  } else if (visibles?.length === 0) {
    textoVacio = { titulo: `Ningún entrenamiento coincide con «${texto.trim()}»`, detalle: 'Revisa lo que escribiste o busca otra palabra.' }
    accionVacio = <Boton variante="secundario" onClick={() => setTexto('')}>Mostrar todos</Boton>
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 tabIndex={-1} className="text-3xl font-bold">Entrenamientos</h1>
        <p className="mt-1 text-slate-600">Elige uno para ver sus ejercicios, repeticiones y calorías.</p>
      </div>
      <FiltroCategorias categorias={CATEGORIAS} categoria={categoria} onCategoria={elegirCategoria} texto={texto} onTexto={setTexto} />
      <section aria-label="Resultados" aria-busy={consulta.cargando || consulta.actualizando} className="flex flex-col gap-4">
        {/* El esqueleto ya es el aviso de carga: un solo estado para los lectores de pantalla */}
        {consulta.cargando ? (
          <EsqueletoLista />
        ) : (
          <MensajeEstado consulta={consulta} vacio={textoVacio !== null} textoVacio={textoVacio}>
            {accionVacio}
          </MensajeEstado>
        )}
        {consulta.error && consulta.datos && <p className="text-sm text-slate-600">Mientras tanto, sigues viendo la lista anterior.</p>}
        {visibles?.length > 0 && <ListaEntrenamientos entrenamientos={visibles} busqueda={busquedaDetalle} origen={search} idsEnPlan={idsEnPlan} />}
      </section>
    </div>
  )
}
