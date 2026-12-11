const tonos = {
  neutro: 'bg-slate-100 text-slate-700',
  pulso: 'bg-pulso-50 text-pulso-900',
  exito: 'bg-emerald-50 text-emerald-800',
}

/** Etiqueta corta de solo lectura: categoría, nivel, músculo o "En tu plan". */
export default function Insignia({ tono = 'neutro', children }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tonos[tono]}`}>{children}</span>
}
