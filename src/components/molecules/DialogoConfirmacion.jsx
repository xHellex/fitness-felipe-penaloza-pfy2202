import { useEffect, useId, useRef } from 'react'
import Boton from '../atoms/Boton.jsx'

/**
 * Confirmación con el <dialog> nativo y showModal(): el navegador atrapa el foco, oscurece el fondo,
 * lo deja inerte y cierra con Escape. Cerrar por fuera de los botones (Escape) cuenta como cancelar.
 * abierto lo decide quien lo usa; el foco empieza en Cancelar, la opción que no borra nada.
 */
export default function DialogoConfirmacion({ abierto, titulo, textoConfirmar, onConfirmar, onCancelar, children }) {
  const refDialogo = useRef(null)
  const refCancelar = useRef(null)
  const idTitulo = useId()
  const idTexto = useId()

  useEffect(() => {
    const dialogo = refDialogo.current
    if (abierto && !dialogo.open) {
      dialogo.showModal()
      refCancelar.current.focus()
    } else if (!abierto && dialogo.open) {
      dialogo.close()
    }
  }, [abierto])

  return (
    <dialog
      ref={refDialogo}
      aria-labelledby={idTitulo}
      aria-describedby={idTexto}
      // Al confirmar, quien lo usa pasa abierto a false y el cierre que sigue no es una cancelación
      onClose={() => {
        if (abierto) onCancelar()
      }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      <h2 id={idTitulo} className="text-xl font-bold text-slate-900">{titulo}</h2>
      <p id={idTexto} className="mt-2 text-slate-700">{children}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Boton ref={refCancelar} variante="secundario" onClick={onCancelar}>Cancelar</Boton>
        <Boton onClick={onConfirmar}>{textoConfirmar}</Boton>
      </div>
    </dialog>
  )
}
