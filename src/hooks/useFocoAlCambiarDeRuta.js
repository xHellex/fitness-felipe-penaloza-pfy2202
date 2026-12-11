import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Rutas accesibles: al cambiar de ruta, el foco va al <h1> de la página nueva (con tabIndex={-1}),
 * para que los lectores de pantalla la anuncien. Solo cuenta la ruta: cambiar los parámetros
 * (la categoría) o que llegue un dato no mueve el foco, y en la primera carga tampoco.
 * Vive en la plantilla, que no se desmonta al navegar; por eso recuerda la ruta anterior.
 */
export function useFocoAlCambiarDeRuta(refContenido) {
  const { pathname } = useLocation()
  const anterior = useRef(pathname)

  useEffect(() => {
    if (anterior.current === pathname) return
    anterior.current = pathname
    refContenido.current?.querySelector('h1')?.focus()
  }, [pathname, refContenido])
}
