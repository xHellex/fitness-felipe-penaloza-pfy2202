// Íconos SVG propios, sin emojis (se ven distinto en cada sistema)
const trazos = {
  pulso: 'M3 12h4l3-8 4 16 3-8h4',
  reloj: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  fuego: 'M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.5 1.5-4 2-6.5 1.5 1 2.5 2.5 2.5 4.5',
  alerta: 'M12 3 2 20h20L12 3zM12 10v4M12 17v.5',
  check: 'M4 12l5 5L20 6',
  mas: 'M12 5v14M5 12h14',
  basura: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  cerrar: 'M6 6l12 12M18 6 6 18',
}

/** Ícono decorativo: el texto que lo acompaña (o el aria-label del botón) es lo que leen los lectores de pantalla. */
export default function Icono({ nombre, className = 'size-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={trazos[nombre]} />
    </svg>
  )
}
