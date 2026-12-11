import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import Boton from '../components/atoms/Boton.jsx'
import DialogoConfirmacion from '../components/molecules/DialogoConfirmacion.jsx'
import MensajeEstado from '../components/molecules/MensajeEstado.jsx'
import ResumenProgreso from '../components/molecules/ResumenProgreso.jsx'
import HistorialSesiones from '../components/organisms/HistorialSesiones.jsx'
import PlanSemanal from '../components/organisms/PlanSemanal.jsx'
import { useAccionesPlan, usePlan } from '../context/contextosPlan.js'
import { progresoSemanal } from '../context/plan.js'
import { useTituloPagina } from '../hooks/useTituloPagina.js'

const PLAN_VACIO = {
  titulo: 'Tu plan está vacío',
  detalle: 'Abre un entrenamiento y elige "Agregar al plan" para empezar.',
}

/**
 * Mi plan: el progreso de la semana, los entrenamientos del plan (registrar una sesión o quitarlo),
 * el historial y "Vaciar plan" con confirmación. Lo que cambia se anuncia en un <output>; si el botón
 * que tenía el foco desaparece, el foco pasa a un título, no se pierde.
 */
export default function PaginaMiPlan() {
  const plan = usePlan()
  const { quitar, registrar, vaciar, reloj } = useAccionesPlan()
  const [anuncio, setAnuncio] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const refTitulo = useRef(null)
  const refTituloPlan = useRef(null)
  const recienVaciado = useRef(false)
  const idPlan = useId()
  const idHistorial = useId()
  useTituloPagina('Mi plan')

  // Después de vaciar, el foco va al título. No puede ir antes: mientras el diálogo está abierto la página
  // es inerte, y al cerrarse el diálogo devuelve el foco al botón "Vaciar plan", que ya no está.
  // Este efecto corre después del efecto del diálogo, que es el que lo cierra
  useEffect(() => {
    if (!confirmando && recienVaciado.current) {
      recienVaciado.current = false
      refTitulo.current.focus()
    }
  }, [confirmando])

  const alRegistrar = (entrenamiento) => {
    registrar(entrenamiento.id)
    setAnuncio(`Registraste una sesión de ${entrenamiento.titulo}.`)
  }
  const alQuitar = (entrenamiento) => {
    quitar(entrenamiento.id)
    setAnuncio(`Quitaste ${entrenamiento.titulo} de tu plan.`)
    refTituloPlan.current.focus()
  }
  const alVaciar = () => {
    vaciar()
    setConfirmando(false)
    setAnuncio('Vaciaste tu plan.')
    recienVaciado.current = true
  }

  const cantidad = plan.entrenamientos.length

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 ref={refTitulo} tabIndex={-1} className="text-3xl font-bold">Mi plan</h1>
        <p className="mt-1 text-slate-600">Registra cada sesión que completes y sigue tu avance de la semana.</p>
        <output className="mt-2 block font-semibold text-emerald-800">{anuncio}</output>
      </div>

      <ResumenProgreso progreso={progresoSemanal(plan.sesiones, reloj())} />

      <section aria-labelledby={idPlan} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id={idPlan} ref={refTituloPlan} tabIndex={-1} className="text-2xl font-bold">Entrenamientos del plan</h2>
          {cantidad > 0 && <Boton variante="secundario" onClick={() => setConfirmando(true)}>Vaciar plan</Boton>}
        </div>
        {cantidad === 0 ? (
          <MensajeEstado vacio textoVacio={PLAN_VACIO}>
            <Link to="/entrenamientos" className="btn btn-primario">Ver entrenamientos</Link>
          </MensajeEstado>
        ) : (
          <PlanSemanal entrenamientos={plan.entrenamientos} onRegistrar={alRegistrar} onQuitar={alQuitar} />
        )}
      </section>

      <section aria-labelledby={idHistorial} className="flex flex-col gap-4">
        <h2 id={idHistorial} className="text-2xl font-bold">Historial de sesiones</h2>
        <HistorialSesiones sesiones={plan.sesiones} />
      </section>

      <DialogoConfirmacion
        abierto={confirmando}
        titulo="¿Vaciar tu plan?"
        textoConfirmar="Vaciar plan"
        onConfirmar={alVaciar}
        onCancelar={() => setConfirmando(false)}
      >
        {cantidad === 1 ? 'Se quitará el entrenamiento' : `Se quitarán los ${cantidad} entrenamientos`} de tu plan. Tu historial de sesiones se conserva.
      </DialogoConfirmacion>
    </div>
  )
}
