import { useEffect } from 'react'

/** Título de la pestaña del navegador: "Tabata express · Pulso". */
export function useTituloPagina(titulo) {
  useEffect(() => {
    document.title = `${titulo} · Pulso`
  }, [titulo])
}
