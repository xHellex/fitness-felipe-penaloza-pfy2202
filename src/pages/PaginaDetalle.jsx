import { useId, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import Esqueleto from '../components/atoms/Esqueleto.jsx'
import Icono from '../components/atoms/Icono.jsx'
import Insignia from '../components/atoms/Insignia.jsx'
import BotonAccion from '../components/molecules/BotonAccion.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import DetalleEjercicios, { EsqueletoEjercicios } from '../components/organisms/DetalleEjercicios.jsx'
import { useAccionesPlan, usePlan } from '../context/contextosPlan.js'
import { useDetalleEntrenamiento } from '../hooks/useDetalleEntrenamiento.js'
import { useEntrenamiento } from '../hooks/useEntrenamiento.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'
import { nombreCategoria, nombreNivel } from '../utils/catalogo.js'
import { formatearMinutos } from '../utils/formato.js'
import { conParametro } from '../utils/parametros.js'

const enlaceLista = (texto) => <Link to="/entrenamientos" className="btn btn-secundario">{texto}</Link>

/**
 * Detalle de un entrenamiento. Cambiar el modo demostración es otro escenario: el contenido se vuelve
 * a montar (key), porque Apollo no repite una consulta si solo cambian su contexto y su política de caché.
 */
export default function PaginaDetalle() {
  const [parametros] = useSearchParams()
  const simular = parametros.get('simular') ?? undefined
  return <ContenidoDetalle key={simular ?? 'sin-simular'} simular={simular} />
}

/**
 * El encabezado (REST, o los datos de la tarjeta en location.state) y los ejercicios (GraphQL)
 * cargan y fallan por separado: un error en uno no oculta el otro.
 */
function ContenidoDetalle({ simular }) {
  const { id } = useParams()
  const { state } = useLocation()
  const encabezado = useEntrenamiento(id, { simular, inicial: state?.entrenamiento })
  const ejercicios = useDetalleEntrenamiento(id, { simular })
  const idEjercicios = useId()

  // El <h1> nunca muestra el id: si el encabezado falla, el título puede llegar igual desde GraphQL
  let titulo = encabezado.datos?.titulo ?? ejercicios.detalle?.titulo
  if (!titulo) titulo = encabezado.error ? 'Entrenamiento no disponible' : 'Cargando entrenamiento…'
  useTituloPagina(titulo)

  // Volver a la misma lista (con su filtro) si se llegó desde ella; si no, a la lista completa
  const origen = typeof state?.origen === 'string' && state.origen.startsWith('?') ? state.origen : null
  const volver = { pathname: '/entrenamientos', search: origen ?? conParametro(new URLSearchParams(), 'simular', simular).toString() }
  const noExiste = encabezado.error?.tipo === 'no-encontrado'

  return (
    <article className="flex flex-col gap-6">
      <Link to={volver} className="inline-flex min-h-11 items-center self-start font-semibold text-pulso-700"><span aria-hidden="true">←&nbsp;</span>Volver a los entrenamientos</Link>
      <h1 tabIndex={-1} className="text-3xl font-bold">{titulo}</h1>

      {noExiste ? (
        <MensajeEstado consulta={encabezado}>{enlaceLista('Ver los entrenamientos')}</MensajeEstado>
      ) : (
        <>
          <section aria-label="Datos del entrenamiento" aria-busy={encabezado.cargando} className="flex flex-col gap-3">
            <MensajeEstado consulta={encabezado} textoCargando="Cargando los datos del entrenamiento…" />
            {encabezado.cargando && <Esqueleto className="h-6 w-full max-w-sm" />}
            {encabezado.datos && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Insignia tono="pulso">{nombreCategoria(encabezado.datos.categoria)}</Insignia>
                  <Insignia>{nombreNivel(encabezado.datos.nivel)}</Insignia>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                    <Icono nombre="reloj" className="size-4" /> {formatearMinutos(encabezado.datos.duracionMinutos)}
                  </span>
                </div>
                <p className="text-slate-600">{encabezado.datos.resumen}</p>
              </>
            )}
            <AgregarAlPlan encabezado={encabezado.datos} detalle={ejercicios.detalle} />
          </section>

          <section aria-labelledby={idEjercicios} aria-busy={ejercicios.cargando || ejercicios.actualizando} className="flex flex-col gap-4">
            <h2 id={idEjercicios} className="text-2xl font-bold">Ejercicios</h2>
            <MensajeEstado consulta={ejercicios} textoCargando="Cargando ejercicios…">
              {ejercicios.error?.tipo === 'no-encontrado' && enlaceLista('Ver los entrenamientos')}
            </MensajeEstado>
            {ejercicios.cargando && <EsqueletoEjercicios />}
            {ejercicios.detalle && <DetalleEjercicios detalle={ejercicios.detalle}>{enlaceLista('Ver otros entrenamientos')}</DetalleEjercicios>}
          </section>
        </>
      )}
    </article>
  )
}

/**
 * "Agregar al plan" necesita la duración (REST) y las calorías (GraphQL): aparece cuando están los dos.
 * El <output> existe desde el principio para que el aviso se anuncie al agregar.
 */
function AgregarAlPlan({ encabezado, detalle }) {
  const { entrenamientos } = usePlan()
  const { agregar } = useAccionesPlan()
  const [anuncio, setAnuncio] = useState('')
  const listo = encabezado && detalle
  const enPlan = listo && entrenamientos.some(({ id }) => id === encabezado.id)

  const alAgregar = () => {
    agregar({ ...encabezado, caloriasTotales: detalle.caloriasTotales })
    setAnuncio(`Agregaste ${encabezado.titulo} a tu plan.`)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {listo && <BotonAccion accion={enPlan ? 'enPlan' : 'agregar'} nombre={encabezado.titulo} onClick={alAgregar} />}
      {enPlan && <Link to="/mi-plan" className="font-semibold text-pulso-700">Ver mi plan</Link>}
      <output className="text-sm font-semibold text-emerald-800">{anuncio}</output>
    </div>
  )
}
