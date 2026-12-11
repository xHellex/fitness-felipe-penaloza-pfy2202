const tonos = {
  neutro: 'bg-slate-100 text-slate-700',
  pulso: 'bg-pulso-50 text-pulso-900',
}

/** Etiqueta corta: categoría, nivel o músculo. */
export default function Insignia({ tono = 'neutro', children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tonos[tono]}`}>{children}</span>
}
