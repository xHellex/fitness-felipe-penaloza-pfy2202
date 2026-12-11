import { render } from '@testing-library/react'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { MemoryRouter, Route, Routes } from 'react-router'
import { TERMINOS_TECNICOS } from '../../test/lenguaje.js'
import { ErrorApi, MENSAJES } from '../services/mensajes.js'
import { ACCIONES } from '../utils/acciones.js'
import { CATEGORIAS } from '../utils/catalogo.js'
import BotonAccion from './molecules/BotonAccion.jsx'
import DialogoConfirmacion from './molecules/DialogoConfirmacion.jsx'
import FiltroCategorias from './molecules/FiltroCategorias.jsx'
import MensajeEstado from './molecules/MensajeEstado.jsx'
import ResumenProgreso from './molecules/ResumenProgreso.jsx'
import DetalleEjercicios, { EsqueletoEjercicios } from './organisms/DetalleEjercicios.jsx'
import HistorialSesiones from './organisms/HistorialSesiones.jsx'
import ListaEntrenamientos, { EsqueletoLista } from './organisms/ListaEntrenamientos.jsx'
import PlanSemanal from './organisms/PlanSemanal.jsx'
import FallaArranque from './templates/FallaArranque.jsx'
import PlantillaSitio from './templates/PlantillaSitio.jsx'

const entrenamiento = { id: 'a', titulo: 'Carrera suave', categoria: 'cardio', duracionMinutos: 30, nivel: 'principiante', resumen: 'Trote.' }
const ejercicio = (id, repeticiones, duracionSegundos) => ({
  id, nombre: `Ejercicio ${id}`, series: 2, repeticiones, duracionSegundos, descansoSegundos: 0, calorias: 10, musculos: ['piernas'],
})
const detalle = { descripcion: 'Rutina.', equipamiento: [], caloriasTotales: 20, ejercicios: [ejercicio('1', 10, null), ejercicio('2', null, 30)] }

/** Todos los textos de una vista: lo que se ve y lo que leen los lectores de pantalla (atributos). */
function textosDe(contenedor) {
  // Testing Library no lista los atributos de todos los elementos: se leen directamente del DOM
  // eslint-disable-next-line testing-library/no-node-access -- solo lectura de aria-label, title, placeholder y alt
  const atributos = [...contenedor.querySelectorAll('[aria-label], [title], [placeholder], [alt]')]
    .flatMap((elemento) => ['aria-label', 'title', 'placeholder', 'alt'].map((nombre) => elemento.getAttribute(nombre)))
    .filter(Boolean)
  return [contenedor.textContent, ...atributos].join(' | ')
}

const conRouter = (ui, ruta = '/') => (
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route element={<PlantillaSitio enPlan={3} />}>
        <Route path="*" element={ui} />
      </Route>
    </Routes>
  </MemoryRouter>
)

// Cada componente en cada uno de sus estados, con sus textos fijos a la vista
const VISTAS = [
  ['la plantilla con la cabecera, el pie y cada aviso del modo demostración', ['servidor', 'red', 'forma', 'graphql', 'otra'].map((simular) => conRouter(<p />, `/?simular=${simular}`))],
  ['la lista y su esqueleto', [conRouter(<ListaEntrenamientos entrenamientos={[entrenamiento]} />), <EsqueletoLista key="e" />]],
  ['el detalle con ejercicios de los dos formatos, vacío y su esqueleto', [
    <DetalleEjercicios key="d" detalle={detalle} />,
    <DetalleEjercicios key="v" detalle={{ ...detalle, ejercicios: [], caloriasTotales: 0 }} />,
    <EsqueletoEjercicios key="e" />,
  ]],
  ['el filtro con texto (botón de solo ícono)', [<FiltroCategorias key="f" categorias={CATEGORIAS} categoria="" onCategoria={jest.fn()} texto="yoga" onTexto={jest.fn()} />]],
  ['cada acción', Object.keys(ACCIONES).map((accion) => <BotonAccion key={accion} accion={accion} nombre="Carrera suave" onClick={jest.fn()} />)],
  ['MensajeEstado cargando, actualizando y con cada tipo de error', [
    <MensajeEstado key="c" consulta={{ cargando: true }} />,
    <MensajeEstado key="a" consulta={{ actualizando: true }} />,
    ...Object.keys(MENSAJES).map((tipo) => <MensajeEstado key={tipo} consulta={{ error: new ErrorApi(tipo), recargar: jest.fn() }} />),
  ]],
  ['el plan, el progreso, el historial (con y sin sesiones) y el diálogo de confirmación', [
    conRouter(<PlanSemanal entrenamientos={[{ id: 'a', titulo: 'Carrera suave', duracionMinutos: 30, caloriasTotales: 250 }]} onRegistrar={jest.fn()} onQuitar={jest.fn()} />),
    <ResumenProgreso key="r" progreso={{ semana: '2026-12-07', sesiones: 1, minutos: 30, calorias: 250 }} />,
    <HistorialSesiones key="h" sesiones={[{ entrenamientoId: 'a', titulo: 'Carrera suave', minutos: 30, calorias: 250, fecha: '2026-12-08T12:00:00.000Z' }]} />,
    <HistorialSesiones key="v" sesiones={[]} />,
    <DialogoConfirmacion key="d" abierto titulo="¿Vaciar tu plan?" textoConfirmar="Vaciar plan" onConfirmar={jest.fn()} onCancelar={jest.fn()}>Se quitarán.</DialogoConfirmacion>,
  ]],
  ['los avisos de arranque', [<FallaArranque key="s" motivo="servicio" />, <FallaArranque key="n" motivo="navegador" />]],
]

describe('convenciones de los componentes', () => {
  test.each(VISTAS)('sin términos técnicos en los textos fijos: %s', (_vista, elementos) => {
    for (const elemento of elementos) {
      const { container, unmount } = render(elemento)
      expect(textosDe(container)).not.toMatch(TERMINOS_TECNICOS)
      unmount()
    }
  })

  test('data-testid solo en las tarjetas y las filas que se repiten', () => {
    const carpeta = path.join(process.cwd(), 'src')
    const componentes = fs.readdirSync(carpeta, { recursive: true }).filter((archivo) => /\.jsx$/.test(archivo) && !/\.test\.jsx$/.test(archivo))
    const usados = componentes.flatMap((archivo) =>
      [...fs.readFileSync(path.join(carpeta, archivo), 'utf8').matchAll(/data-testid="([^"]+)"/g)].map((coincidencia) => coincidencia[1]),
    )

    expect(usados.sort()).toEqual(['fila-ejercicio', 'fila-plan', 'fila-sesion', 'tarjeta-entrenamiento'])
  })
})
