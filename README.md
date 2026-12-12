# Pulso · Seguimiento de entrenamientos

**Actividad sumativa: "Desarrollando componentes frontend con calidad en el código"**, Desarrollo Frontend II (PFY2202), semana 8.
Autor: Felipe Peñaloza.

Aplicación React para seguir entrenamientos: la lista llega por una API REST simulada y el detalle (ejercicios, repeticiones y calorías) por una API GraphQL simulada, ambas con MSW.

> En desarrollo. Este README se completa con los resultados, la API, el linting, las pruebas y las E2E.

## Registro de pruebas

Se actualiza en el mismo commit que cambia las pruebas.

| Fecha | Paso | Pruebas de Jest | Stmts | Branch | Funcs | Lines | Umbral |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |
| 11-12-2026 | Arranque (F2) | 17 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | API REST, cliente y mensajes (F3) | 70 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | API GraphQL, Apollo y validaciones compartidas (F4) | 107 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | Hooks de lista y detalle (F5) | 132 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | Componentes (F6) | 186 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | Páginas, rutas y flujos de integración (F7) | 226 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | Esqueleto accesible y lista anterior con el error | 228 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | Mi plan: registrar y seguir (F8) | 293 | 100 % | 100 % | 100 % | 100 % | 90 % |
| 11-12-2026 | Insignia "En tu plan" y progreso en el inicio | 300 | 100 % | 100 % | 100 % | 100 % | 90 % |

## Comandos

Requisitos: **Node 22** o superior y, para las pruebas E2E, **Google Chrome**.

```bash
npm install
npm run dev             # http://localhost:5173
npm run lint            # ESLint
npm test                # Jest + React Testing Library
npm run test:coverage   # con cobertura (umbral obligatorio del 90 %)
npm run e2e             # Cypress sin interfaz, en Chrome
npm run e2e:abrir       # la interfaz de Cypress
npm run e2e:electron    # Cypress en Electron, sin necesitar Chrome
```

## Arranque de la aplicación

`src/main.jsx` solo llama a `iniciarAplicacion()`, de `src/arranque.jsx`. Esa función recibe sus dependencias como parámetros (el contenedor, el navegador, el worker de MSW, el modo y la ruta base), así que se prueba en Jest:

1. Si el navegador no tiene Service Worker, muestra un aviso (`FallaArranque`) y no intenta iniciar la API simulada.
2. Inicia la API simulada (MSW) en la ruta base del sitio, **antes** de mostrar la app, para que la primera consulta ya la encuentre.
3. Si la API simulada no inicia, muestra `FallaArranque` y registra el detalle técnico con `registrarFallo`.
4. Si todo está listo, muestra la app.

- **`FallaArranque`** es un componente de React: no se arma HTML a mano con `innerHTML`. Sus textos no usan términos técnicos; una prueba lo verifica con la lista de `test/lenguaje.js`.
- **`registrarFallo(contexto, error)`** deja el fallo en la consola como aviso solo en desarrollo. En producción y en las pruebas no escribe nada. Reemplaza los `catch` vacíos.
- **Peticiones sin simular** (`src/mocks/sinSimular.js`): en desarrollo, MSW avisa solo si una petición a la API (`…/api/…` o `…/graphql`) no está simulada, y deja pasar los archivos de Vite. En producción deja pasar todo en silencio. En las pruebas de Jest, una petición sin simular hace fallar la prueba.

## API REST simulada

MSW responde la API en el navegador (Service Worker) y en las pruebas de Jest (Node), con los mismos handlers (`src/mocks/handlers/rest.js`). Los datos están en `src/mocks/datos/entrenamientos.js`: 10 entrenamientos en 5 categorías.

| Petición | Respuesta |
| :--- | :--- |
| `GET /api/entrenamientos` | `200` con la lista: `id`, `titulo`, `duracionMinutos`, `categoria`, `nivel` y `resumen` |
| `GET /api/entrenamientos?categoria=fuerza` | `200` con la lista filtrada en el servidor |
| `GET /api/entrenamientos?categoria=natacion` | `200 []`: categoría válida sin entrenamientos (estado vacío) |
| `GET /api/entrenamientos/:id` | `200` con **los mismos campos de la lista** (nunca los ejercicios ni las calorías, que son de GraphQL), o `404 { mensaje }` si no existe. Una prueba revisa los campos de cada entrenamiento |

**Escenarios para probar los errores desde la interfaz** (modo demostración, en cualquiera de las dos rutas):

| Parámetro | Respuesta | Qué ve la persona |
| :--- | :--- | :--- |
| `?simular=servidor` | `500 { mensaje }` | "El servicio tuvo un problema", con Reintentar |
| `?simular=red` | Falla de conexión | "Sin conexión", con Reintentar |
| `?simular=forma` | `200 { datos: 'inesperado' }` | "Recibimos información incompleta", sin Reintentar |

**Cliente y errores.** `obtenerJSON` (`src/services/rest/clienteRest.js`) traduce cada falla a un `ErrorApi` con un tipo, y `src/services/mensajes.js` tiene una sola tabla con lo que ve la persona por tipo:

| Tipo | Cuándo | Reintentar |
| :--- | :--- | :-: |
| `servidor` | Un 5xx, con o sin cuerpo JSON | Sí |
| `red` | La petición no llega | Sí |
| `no-encontrado` | Un 404 con el mensaje JSON de la API | No |
| `sin-servicio` | Un 404 sin JSON: lo respondió el hosting porque la API simulada no está activa | No (se pide recargar) |
| `respuesta` | Un cuerpo que no es JSON, una forma inesperada o un 4xx distinto de 404 | No |

Cada tipo tiene un título, un detalle y una sugerencia **sin términos técnicos**: una prueba recorre todos los tipos con la lista de `test/lenguaje.js`. Aparte tiene una `ayudaTecnica`, que solo va al registro (`registrarErrorApi`, en la consola de desarrollo) y nunca a la pantalla.

**La URL de la API** la arma `resolverBaseApi(base, origen)` (`src/services/rest/urlApi.js`), una función con prueba: funciona con la ruta base `/`, con la de GitHub Pages (`/fitness-felipe-penaloza-pfy2202/`) y con o sin barra final. `config/entorno.js` solo entrega la ruta base.

## API GraphQL simulada

El detalle de un entrenamiento (ejercicios, series, repeticiones o tiempo, y calorías) llega por GraphQL con **Apollo Client 4**. MSW responde la operación `DetalleEntrenamiento` en cualquier ruta que termine en `/graphql` (`src/mocks/handlers/graphql.js`), con los datos de `src/mocks/datos/detalles.js`.

```graphql
type Ejercicio {
  id: ID!
  nombre: String!
  series: Int!
  repeticiones: Int          # null si el ejercicio es por tiempo
  duracionSegundos: Int      # null si es por repeticiones
  descansoSegundos: Int!
  calorias: Int!
  musculos: [String!]!
}

type Entrenamiento {
  id: ID!
  titulo: String!
  categoria: String!
  descripcion: String!
  equipamiento: [String!]!
  caloriasTotales: Int!
  ejercicios: [Ejercicio!]!
}

type Query {
  entrenamiento(id: ID!): Entrenamiento
}
```

La consulta (`src/services/graphql/operaciones.js`) pide solo los campos que usa la interfaz:

```graphql
query DetalleEntrenamiento($id: ID!) {
  entrenamiento(id: $id) {
    id titulo categoria descripcion equipamiento caloriasTotales
    ejercicios { id nombre series repeticiones duracionSegundos descansoSegundos calorias musculos }
  }
}
```

| Caso | Respuesta | Qué significa |
| :--- | :--- | :--- |
| Un `id` de la lista | `{ data: { entrenamiento: {...} } }`, con `__typename` en cada objeto | El detalle |
| `estiramientos-oficina` | `ejercicios: []` y `caloriasTotales: 0` | Estado vacío del detalle |
| Un `id` inexistente | `{ data: { entrenamiento: null } }` (status 200) | `no-encontrado`, sin Reintentar |
| Encabezado `x-simular: graphql` | `{ errors: [{ message, extensions: { code: 'SERVICIO_NO_DISPONIBLE' } }] }` | Error GraphQL, con Reintentar |

**Coherencia de los datos**, cada regla con su prueba:

- **El mismo `id` en las dos APIs (prueba cruzada):** la prueba pide la lista a la API REST y consulta en GraphQL cada entrenamiento, que debe tener el mismo `id`, título y categoría.
- **`caloriasTotales` es la suma de las calorías de los ejercicios.** El handler la calcula, así que no se puede desalinear de los datos. Una prueba lo comprueba en todos los entrenamientos y `interpretarDetalle` rechaza una respuesta que no cumpla.
- **Exactamente uno de `repeticiones` o `duracionSegundos`:** un ejercicio es por repeticiones (`3 × 12`) o por tiempo (`3 × 45 s`), nunca ambos ni ninguno. Una prueba lo revisa en todos los ejercicios y comprueba que hay de los dos tipos.
- **Los ids de los ejercicios no se repiten**, porque Apollo guarda en su caché un objeto por `__typename` e `id`.

**Validación y errores.** `interpretarDetalle` (`src/services/graphql/detalle.js`) valida la forma antes de entregarla a la interfaz. `traducirErrorGraphql` (`src/services/graphql/errores.js`) traduce los errores de Apollo a **la misma tabla de mensajes de REST**, así la interfaz muestra un solo formato y aplica la misma regla de Reintentar. Las pruebas usan los errores reales de Apollo, provocados con MSW:

| Lo que pasa | Error de Apollo | Tipo | Reintentar |
| :--- | :--- | :--- | :-: |
| La respuesta trae `errors` | `CombinedGraphQLErrors` | `servidor` | Sí |
| Un status 5xx | `ServerError` | `servidor` | Sí |
| La red caída | Falla del `fetch` | `red` | Sí |
| 404 o 405 (en Pages, sin la API simulada, `/graphql` no existe o no acepta POST) | `ServerError` | `sin-servicio` | No |
| Un 200 que no es JSON | `ServerParseError` | `respuesta` | No |
| `entrenamiento: null` | (no es error de Apollo; lo detecta `interpretarDetalle`) | `no-encontrado` | No |

**Un cliente Apollo nuevo por prueba.** `crearClienteApollo()` entrega un cliente con su propia caché cada vez. Una prueba muestra por qué: un cliente ya usado responde desde su caché sin hacer ninguna petición, aunque el servicio esté caído, mientras que un cliente nuevo sí pide los datos y recibe el error.

## Componentes

Organizados con diseño atómico en `src/components/`, con Tailwind CSS 4 (la paleta y las clases `.btn` y `.control` están en `src/index.css`):

| Nivel | Componentes |
| :--- | :--- |
| Átomos | `Boton`, `Icono` (SVG propios), `Insignia`, `Esqueleto` |
| Moléculas | `TarjetaEntrenamiento`, `FilaEjercicio`, `MensajeEstado`, `FiltroCategorias`, `BotonAccion`, `ResumenProgreso`, `DialogoConfirmacion` |
| Organismos | `CabeceraSitio`, `PieSitio`, `ListaEntrenamientos`, `DetalleEjercicios`, `PlanSemanal`, `HistorialSesiones` |
| Plantillas | `PlantillaSitio` (salto al contenido, cabecera, aviso del modo demostración, contenido y pie), `FallaArranque` |

**Regla de separación:** las moléculas y los organismos solo reciben props; las páginas coordinan los datos con los hooks; los hooks usan los servicios; y solo los servicios conocen `fetch` y Apollo.

- **`MensajeEstado`** muestra los cuatro estados de una sección con el mismo criterio en toda la app. Con **cargando** (la primera vez, sin datos) muestra un aviso visible junto al esqueleto. En la lista, el aviso es el propio esqueleto (`EsqueletoLista`, con `role="status"`), para que haya un solo estado que anunciar. Con **actualizando** (con datos a la vista) muestra **"Actualizando…" visible**, no solo para lectores de pantalla. Con **error** muestra el título y la sugerencia de la tabla de mensajes, y Reintentar solo si el tipo lo permite. Con **vacío** muestra un título, un detalle y una acción. Cada estado tiene su prueba.
- **`FilaEjercicio`** muestra las series en los dos formatos: `3 × 12` por repeticiones o `3 × 45 s` por tiempo (`1 × 20 min` si pasa del minuto). Como el "×" se lee raro en voz alta, los lectores de pantalla reciben la frase completa ("3 series de 12 repeticiones"). Las dos ramas están probadas, con el singular y el caso sin descanso.
- **`BotonAccion`** toma los textos, los íconos y los estados de **`ACCIONES` (`src/utils/acciones.js`), su única fuente**: "Agregar al plan", "En tu plan" (deshabilitado), "Registrar sesión" y "Quitar del plan". El nombre accesible incluye siempre el entrenamiento ("Registrar sesión: Tabata express").
- **Botones de solo ícono con `aria-label`:** "Quitar del plan: *entrenamiento*" y "Borrar la búsqueda". Las pruebas los encuentran por ese nombre.
- **`TarjetaEntrenamiento`** es un enlace en toda su superficie y lleva sus datos en `location.state`, para que el encabezado del detalle aparezca sin otra petición. Si el entrenamiento ya está en el plan, muestra la insignia **"En tu plan"**, de solo lectura: no es un botón (ver [Mi plan](#mi-plan)).
- **El aviso del modo demostración** describe la falla en palabras de la persona ("el servicio caído") en vez del valor técnico de `?simular=`. "Salir del modo demostración" quita solo ese parámetro, sobre una copia de los parámetros.

**Convenciones con prueba** (`src/components/convenciones.test.jsx`):

- **Sin términos técnicos en los textos fijos:** se renderiza cada componente en cada uno de sus estados y se revisan el texto visible y los atributos que leen los lectores de pantalla (`aria-label`, `title`, `placeholder`, `alt`) con la lista de `test/lenguaje.js`.
- **`data-testid` solo en lo que se repite:** las tarjetas (`tarjeta-entrenamiento`) y las filas de ejercicios (`fila-ejercicio`), del plan (`fila-plan`) y del historial (`fila-sesion`). Todo lo demás se busca por su rol y su texto. La prueba revisa todos los componentes y falla si aparece otro `data-testid`.

**Diseño responsivo:** una columna en el teléfono, dos en tablet y tres en escritorio, con controles de al menos 44 × 44 px y `min-h-dvh`. Antes del commit se revisó con una prueba temporal de Cypress a **375 y 1280 px**, sobre una muestra con todos los componentes en sus estados. Se comprobó que no hay desplazamiento horizontal, que cada botón, enlace y control mide al menos 44 × 44 px, la cantidad de columnas (1 y 3) y que "Actualizando…" se ve. Las capturas se revisaron a ojo. La prueba y la muestra se borraron; las pruebas E2E definitivas llegan en F10.

## Hooks de datos

Las páginas no llaman a los servicios directamente: usan estos hooks (`src/hooks/`), que entregan los mismos estados para REST y GraphQL.

| Hook | API | Entrega |
| :--- | :--- | :--- |
| `useEntrenamientos({ categoria, simular })` | REST, la lista | `{ datos, error, cargando, actualizando, recargar }` |
| `useEntrenamiento(id, { simular, inicial })` | REST, el encabezado del detalle | Lo mismo |
| `useDetalleEntrenamiento(id, { simular })` | GraphQL, los ejercicios y las calorías | `{ detalle, error, cargando, actualizando, recargar }` |

Los dos de REST se apoyan en `useRecursoRest`, que cancela la petición pendiente con `AbortController` al salir de la vista o al cambiar de recurso.

**`cargando` y `actualizando` son estados distintos, con pruebas separadas:**

- **`cargando`:** la primera vez, cuando no hay nada que mostrar. La interfaz muestra un esqueleto.
- **`actualizando`:** se vuelve a pedir con datos a la vista (Reintentar, o cambiar de categoría en la lista). La interfaz mantiene los datos anteriores con el aviso "Actualizando…".

En la lista, al cambiar de categoría se sigue viendo la lista anterior hasta que llega la nueva (`conservarDatos`). Si la nueva categoría falla, la lista anterior sigue a la vista bajo el error, con el aviso "Mientras tanto, sigues viendo la lista anterior.", y Reintentar vuelve a "Actualizando…" sobre ella. En el detalle, cambiar de entrenamiento nunca muestra los datos del anterior.

**El encabezado del detalle sin pedir nada.** Desde la lista, la página pasa a `useEntrenamiento` los datos de la tarjeta (`location.state`), y el encabezado aparece al instante, **sin ninguna petición REST**. `location.state` vive en `history.state`, así que también está al recargar y con Atrás o Adelante. Solo un enlace directo (escrito, pegado o desde un marcador) llega sin él, y entonces se pide `GET /api/entrenamientos/:id`. Los datos iniciales solo se usan si son del mismo `id` y tienen la forma esperada. Las pruebas cuentan las peticiones con `test/escuchas.js`.

**Modo demostración del detalle.** Con `simular: 'graphql'`, el hook envía el encabezado `x-simular: graphql` y pide sin caché (`network-only`), para que los datos guardados no tapen el error simulado. Una prueba lee `request.headers` en el handler para confirmar que el encabezado llega, y que no se envía sin el modo demostración.

**Fallos registrados y promesas sin manejar.**

- Cada fallo queda registrado con su ayuda técnica (`registrarErrorApi`, solo en la consola de desarrollo), también cuando un Reintentar vuelve a fallar. Una cancelación no se registra como fallo.
- **Una promesa rechazada que nadie maneja hace fallar la prueba:** Jest 30 lo detecta solo. Se comprobó con una prueba temporal, con un rechazo inmediato y con uno que llega después de que la prueba termina.
- **Apollo 4 ya maneja el rechazo de `refetch`** (`preventUnhandledRejection`). Por eso `recargar` del detalle solo llama a `refetch()`, no devuelve la promesa, y el error llega por el estado del hook. La prueba del Reintentar lo llama como un clic, sin esperar la promesa: si algún día queda un rechazo sin manejar, la prueba falla.

## Páginas y rutas

| Ruta | Página | Datos |
| :--- | :--- | :--- |
| `/` | Inicio: qué es Pulso, el progreso de la semana (si hay plan, con un enlace a Mi plan) y los accesos a la lista, completa o por categoría | `localStorage` |
| `/entrenamientos` | La lista, con la categoría en la URL (`?categoria=`) y la búsqueda por título | REST |
| `/entrenamientos/:id` | El detalle: el encabezado (título, duración, categoría y nivel) y los ejercicios con sus series, descanso y calorías | REST (o `location.state`) + GraphQL |
| `/mi-plan` | Mi plan: el progreso de la semana, los entrenamientos del plan, el historial y "Vaciar plan" | `localStorage` |
| `*` | Página no encontrada | — |

`App.jsx` separa las rutas (`Rutas`) de los proveedores del navegador (Apollo, el plan y `BrowserRouter` en la ruta base del sitio). Las pruebas de integración montan las mismas `Rutas` con `MemoryRouter`, un cliente Apollo nuevo, el plan con un reloj fijo y MSW (`test/renderizar.jsx`).

- **La categoría vive en la URL** y se cambia con `conParametro(previos, clave, valor)` (`src/utils/parametros.js`), que trabaja **sobre una copia**. Una prueba comprueba que los parámetros anteriores no cambian, y otra, que al cambiar la categoría se conservan los demás parámetros. **La búsqueda por título** vive en `useState` y no distingue mayúsculas ni tildes.
- **En el detalle, el encabezado y los ejercicios tienen estados independientes:** un error GraphQL deja visible el encabezado, y un error REST deja cargar los ejercicios. El `<h1>` nunca muestra el `id`: mientras carga dice "Cargando entrenamiento…", y si el encabezado falla toma el título de GraphQL.
- **Un entrenamiento inexistente** muestra un mensaje sin Reintentar y con un enlace a la lista. "Volver a los entrenamientos" regresa a la lista con el filtro con que se llegó, que viaja en `location.state`.
- **El foco se mueve solo al cambiar de ruta:** va al `<h1>` de la página nueva, para que los lectores de pantalla la anuncien (`useFocoAlCambiarDeRuta`, en la plantilla). No se mueve en la primera carga, al cambiar de categoría (solo cambian los parámetros) ni cuando llegan los datos. Cada página pone el título de la pestaña ("Tabata express · Pulso").

**Tabla de escenarios de carga.** Cada fila es una prueba de `src/pages/escenarios.test.jsx`, que comprueba lo que ve la persona, los datos que se conservan y cuántas peticiones se hacen:

| Escenario | Qué ve la persona | Datos que se conservan | Peticiones |
| :--- | :--- | :--- | :-: |
| Primera carga de la lista | Esqueleto y "Cargando entrenamientos…" | — | 1 REST |
| Cambiar de categoría con datos en pantalla | La lista anterior con el aviso **"Actualizando…" visible** | La lista anterior, hasta que llega la nueva | 1 REST |
| Abrir un detalle desde la lista | El encabezado al instante, con los datos de la tarjeta (`location.state`), y un esqueleto en los ejercicios | Título, duración y categoría | 0 REST + 1 GraphQL |
| Recargar un detalle al que se llegó desde la lista | Lo mismo: `location.state` vive en `history.state` y sobrevive a la recarga; la caché de Apollo no | Título, duración y categoría | 0 REST + 1 GraphQL |
| Abrir un detalle por enlace directo (escrito, pegado o desde un marcador) | "Cargando entrenamiento…" y esqueletos que cargan por separado | — | 1 REST + 1 GraphQL |
| Volver a un detalle ya visitado, desde la lista o con Atrás y Adelante | Todo al instante, sin indicador | Todo el detalle (caché de Apollo) | **0** |
| Reintentar después de un error en la primera carga | El esqueleto y "Cargando entrenamientos…" en lugar del mensaje, y después los datos | — | 1 REST |
| Reintentar con la lista anterior a la vista (falló el cambio de categoría) | El error con Reintentar encima de la lista anterior y "Mientras tanto, sigues viendo la lista anterior."; al reintentar, "Actualizando…" sobre la misma lista | La lista anterior, hasta que llega la nueva | 1 REST |

**Comprobado en el navegador** (con pruebas temporales de Cypress, que se borraron):

- **Las peticiones reales**, contadas con la Resource Timing API sobre el build de producción. Desde la lista: 0 REST y 1 GraphQL. Al recargar: 0 REST y 1 GraphQL, con el entrenamiento en `history.state`. Con Atrás y Adelante, solo se vuelve a pedir la lista. Por enlace directo: 1 REST y 1 GraphQL. Ir a la misma URL en que ya está la página actúa como una recarga y conserva `history.state`.
- **Un recorrido real contra `npm run dev`, con la consola espiada:** inicio, lista, filtrar, buscar, detalle, volver, categoría vacía, 404 y entrenamiento inexistente, **sin ningún `console.error` ni `console.warn`**. En el modo demostración, los únicos avisos son los registros de Pulso (`[Pulso] …`).
- **El recorrido encontró un error:** después de "Salir del modo demostración", los ejercicios no se cargaban. Apollo no repite una consulta si solo cambian su contexto y su política de caché. Primero se escribió la prueba de RTL que lo reproduce, y después se corrigió: el contenido del detalle se vuelve a montar al cambiar el modo demostración.

## Mi plan

`/mi-plan` sirve para **registrar y seguir** el plan de ejercicio: los entrenamientos elegidos, una sesión por cada vez que se completa uno, el historial y el progreso de la semana (sesiones, minutos y calorías). Se guarda en `localStorage`.

- **"Agregar al plan" está solo en el detalle**, y aparece cuando ya están la duración (REST) y las calorías (GraphQL). Si los ejercicios fallan, no se ofrece, porque faltaría el dato de las calorías.
  - **Por qué no en la tarjeta de la lista**, aunque el plan del proyecto lo proponía: la lista REST nunca trae calorías (es una regla de la API desde F3, con su prueba), y el progreso suma las calorías de cada sesión. Agregar desde la tarjeta obligaría a guardar un entrenamiento sin calorías, o a pedir el detalle GraphQL de cada tarjeta solo para eso.
  - **En la tarjeta queda una insignia "En tu plan"**, de solo lectura, para que en la lista se vea qué entrenamientos ya están en el plan. Su texto y su ícono salen de `ACCIONES.enPlan`, la misma fuente del botón deshabilitado del detalle.
- **Funciones puras con pruebas primero** (`src/context/plan.js` y `plan.test.js`): `planReducer`, `inicioDeSemana`, `progresoSemanal`, `cargarPlan` y `guardarPlan`. **El reducer y el progreso reciben `ahora` como parámetro**: no leen la hora del sistema. Así cada prueba fija su fecha. `PlanProvider` recibe un `reloj`, que las pruebas reemplazan, y una prueba comprueba que la página usa ese reloj y no la fecha del equipo.
- **Cada sesión guarda una copia** del título, los minutos y las calorías. Si después el entrenamiento se quita del plan o se vacía el plan, el historial y el progreso no cambian. "Vaciar plan" quita los entrenamientos y conserva el historial.
- **La semana va de lunes a domingo, en hora de Chile** (`America/Santiago`), sin depender de la zona horaria del equipo: se probó también con `TZ` en UTC y en Tokio. Las pruebas de los bordes cubren:
  - el domingo a las 23:59:59 y el lunes a las 00:00, en verano (UTC−3) y en invierno (UTC−4);
  - el domingo a las 23:59:59 de Chile, que en UTC ya es lunes;
  - una semana que cruza el fin del horario de verano: el domingo 5 de abril a las 23:00 todavía es de esa semana, aunque con un desfase fijo de UTC−3 parecería lunes;
  - una semana que cruza el año.
- **`localStorage` con versión** (`{ version: 1, … }`). Un plan guardado que no se puede leer, de otra versión o con datos inválidos (título vacío, duración negativa, calorías con decimales, fecha inválida…) se descarta. La app vuelve a un plan vacío, registra el fallo con `registrarFallo` y no se rompe. Si el navegador bloquea el almacenamiento o no queda espacio, pasa lo mismo y el plan sigue en memoria.
- **El progreso también está en el Inicio**, con el mismo `ResumenProgreso`, cuando hay plan (entrenamientos o sesiones). Sus pruebas usan una fecha de 2030, para que una página que leyera la fecha del equipo en vez del reloj de la app haga fallar la prueba.
- **Contextos de estado y de acciones separados** (lección F2 de S3). Una prueba cuenta los renderizados y comprueba que quien solo usa las acciones no se vuelve a pintar al cambiar el plan.
- **"Vaciar plan" con el `<dialog>` nativo** (`DialogoConfirmacion`, con `showModal()`). El navegador atrapa el foco, deja inerte el fondo y cierra con Escape, que cuenta como cancelar. El foco empieza en Cancelar, la opción que no borra nada.
- **Los anuncios y el foco.** Registrar, quitar y vaciar se anuncian en un `<output>` ("Registraste una sesión de Tabata express."). Si el botón que tenía el foco desaparece, el foco pasa a un título: al de la lista después de quitar, y al `<h1>` después de vaciar. En Mi plan hay un "Registrar sesión" por fila, así que `BotonAccion` incluye siempre el entrenamiento en el nombre accesible ("Registrar sesión: Tabata express"). El nombre empieza con el texto visible, para el control por voz.

**Comprobado en el navegador** con una prueba temporal de Cypress sobre el build de producción, a 375 y 1280 px. La prueba agregó un entrenamiento desde el detalle, registró una sesión, recargó la página, cerró el diálogo con Escape real (el foco volvió a "Vaciar plan") y vació el plan. La consola quedó **sin ningún `console.error` ni `console.warn`**. Las capturas se revisaron a ojo y la prueba se borró.

**El navegador encontró dos errores** que Jest no veía:

1. **El foco después de vaciar.** Terminaba en `<body>`: mientras el diálogo modal está abierto la página es inerte, así que el `focus()` sobre el `<h1>` no hacía nada. Después, al cerrarse, el diálogo devolvía el foco al botón "Vaciar plan", que ya no existía. Primero se mejoró el polyfill de `<dialog>` de las pruebas (`test/polyfills.js`), que ahora devuelve el foco como el navegador, y la prueba de RTL reprodujo el error. Después se corrigió: el foco se mueve en un efecto que corre cuando el diálogo ya se cerró.
2. **"Se quitarán el entrenamiento"**, con un solo entrenamiento. Se agregó la prueba del singular y se corrigió.

## Cómo se comprobó que las pruebas detectan errores

Que una prueba pase no basta: también tiene que **fallar si el código se rompe**. En cada paso, un script cambia una línea del código a propósito, corre Jest y restaura el archivo. Cada cambio debe hacer fallar al menos una prueba. En F3 se rompieron 11 cosas, en F4 20, en F5 23, en F6 26, en F7 20 y en F8 32; al final todas fallaron, pero algunas solo después de corregir las pruebas:

- **La validación de la duración (F3).** Se quitó la validación de `duracionMinutos` del servicio REST y ninguna prueba falló. La prueba usaba un entrenamiento con el título vacío **y** la duración como texto (`'30'`), así que el servicio lo rechazaba igual, por el título. Se separó en un caso por campo, más un caso válido, y ahora quitar cualquier validación hace fallar su prueba. La regla quedó comentada en las pruebas: **un caso inválido rompe una sola regla**.
- **Duraciones de 0, negativas o con decimales (F4).** Se cambió la validación de enteros positivos por `Number.isFinite`, y ninguna prueba falló: solo se probaba `'30'`, que las dos rechazan. Se agregaron pruebas para las validaciones compartidas (`src/services/validacion.test.js`) con `0`, `-5`, `2.5`, `'30'` y `NaN`.
- **El Reintentar que vuelve a fallar (F5).** La primera versión de la prueba esperaba la promesa de `recargar()` con `await`. Así, al quitar el manejo del rechazo la prueba fallaba, pero porque el rechazo llegaba a la propia prueba, no porque quedara sin manejar. En la app, el botón no espera esa promesa. Ahora la prueba llama a `recargar()` como un clic, y se comprobó que un rechazo sin manejar (`refetch().then((r) => r)`) la hace fallar.
- **El error oculto mientras se reintenta (F5).** Quitar la regla "sin error mientras carga" no hizo fallar nada: Apollo ya borra sus propios errores al recargar. Pero un error de forma (`interpretarDetalle`) sí seguiría a la vista. Se agregó la prueba de reintentar después de una respuesta con forma inesperada.
- **El filtro al volver y el `location.state` alterado (F7).** Quitar el origen de la tarjeta o su validación no hizo fallar nada: ninguna prueba volvía a la lista desde una tarjeta real, ni usaba un `state` con un origen inválido. Se agregaron las dos.
- **El esqueleto de la lista (F7).** Quitarlo no hacía fallar ninguna prueba de Jest, porque era puramente visual. Ahora es el aviso de carga de la lista: un `role="status"` con nombre accesible y texto visible ("Cargando entrenamientos…"), y bloques grises ocultos para los lectores de pantalla. Quitar el esqueleto, su `role` o su nombre hace fallar 2 o 3 pruebas.
- **El reloj de la página y el cierre del diálogo (F8).** Calcular el progreso con `new Date()` en vez del reloj de la app no hizo fallar nada: el día de la prueba (11 de diciembre) caía en la misma semana que la fecha fija de las pruebas (el 9). Se agregó una prueba con una fecha de otro año. Llamar a Cancelar también al cerrar el diálogo desde el código (después de confirmar) tampoco se notaba. Se agregó esa comprobación.

## Pruebas E2E con Cypress

Cypress prueba el **build de producción** (`vite build` y `vite preview`) en Chrome, con MSW activo en el navegador, igual que en el sitio publicado. `npm run e2e` lo hace todo; `npm run e2e:abrir` abre la interfaz.

| Archivo | Prueba |
| :--- | :--- |
| `00-humo.cy.js` | La portada y la lista llegan desde la API simulada. Va primero y confirma la configuración |
| `01-explorar.cy.js` | **Explora los entrenamientos y los filtra por categoría y título:** Inicio → lista → "Fuerza" (con `?categoria=fuerza` en la URL) → busca "GLUTEOS" → "Natación", sin entrenamientos → "Ver todas las categorías". Las tarjetas coinciden con el fixture en título, categoría y duración |
| `02-detalle.cy.js` | **Abre un entrenamiento y revisa sus ejercicios, repeticiones y calorías:** desde la lista filtrada, el encabezado (REST) y cada ejercicio (GraphQL) coinciden con el fixture: series por repeticiones (`3 × 12`) y por tiempo (`3 × 45 s`), descanso, calorías, total y equipamiento. "Volver" mantiene el filtro |
| `03-plan.cy.js` | **Agrega entrenamientos al plan, registra una sesión y ve su progreso:** agrega 2 entrenamientos desde cada detalle (la tarjeta muestra entonces "En tu plan") → Mi plan → registra una sesión de cada uno → recarga → "Vaciar plan": Tab y Shift+Tab recorren los botones del diálogo, Escape lo cierra y devuelve el foco, y después se confirma. El progreso esperado (sesiones, minutos y calorías) **se calcula desde el fixture** |
| `04-errores.cy.js` | **Se recupera de fallas del servicio y orienta ante un entrenamiento inexistente:** `?simular=servidor` → Reintentar → "Salir del modo demostración" → `?simular=red` → un detalle con `?simular=graphql` (el encabezado sigue visible) → `/entrenamientos/no-existe` (sin Reintentar y con un enlace a la lista). Cada mensaje se revisa **sin lenguaje técnico** |
| `05-movil.cy.js` | **Navega en móvil con el historial y una recarga directa:** con `iphone-x`, Inicio → lista → detalle → Mi plan desde la cabecera → Atrás, Atrás y Adelante → recarga el detalle → una ruta inexistente. En ninguna vista hay desplazamiento horizontal (`cy.sinDesplazamientoHorizontal()`). **Al recargar el detalle al que se llegó desde la lista**, el encabezado está mientras los ejercicios todavía dicen "Cargando ejercicios…", y Resource Timing confirma 0 peticiones REST y 1 GraphQL |

**Resultado:** 6 de 6 pruebas, **sin reintentos** (`CYPRESS_RETRIES=0`), en Chrome y en Electron. La configuración permite un reintento solo en CI (`retries.runMode: 1`), por si el servidor tarda en arrancar; en la corrida de verificación no se usó.

**Reglas de las E2E:**

- **La consola sin errores en todos los flujos.** `cypress/support/e2e.js` espía `console.error` en cada página que carga la app (también después de `cy.reload()`). Al terminar cada prueba, la hace fallar si la app lo llamó. `console.warn` no cuenta: en el modo demostración la app registra ahí las fallas simuladas, a propósito. Se comprobó con una prueba temporal: un `console.warn` pasa, un `console.error` falla, también después de recargar.
- **Sin `cy.wait(ms)` ni `cy.intercept`.** Las pruebas esperan lo que ve la persona, y usan las respuestas reales de MSW. El lint lo impide: `cypress/no-unnecessary-waiting` del plugin y una regla propia (`no-restricted-properties`) para `cy.intercept`. Se comprobó con un archivo temporal.
- **Fixtures propios, escritos a mano** (`cypress/fixtures/`). Ninguna prueba de Cypress importa `src/`. Si las E2E leyeran los mismos datos del mock, un cambio accidental en el mock pasaría sin que nadie lo notara. **Se comprobó:** al cambiar en el mock las repeticiones de "Flexiones de brazos" (de 12 a 15), el flujo 2 falló con "expected … to contain '3 × 12'". Al cambiar la duración de "Carrera suave" (de 30 a 35 minutos), el flujo 1 falló con un diff que mostraba la tarjeta con "35 min".
- **Cada flujo falla si se rompe lo que comprueba.** Además de las dos pruebas de los fixtures: al cambiar en el mock las calorías de un ejercicio de Tabata (de 60 a 61), el flujo 3 falló con "expected ['2', '50 min', '391 kcal'] to deeply equal ['2', '50 min', '390 kcal']". Al poner "(API)" en el título de un error, el flujo 4 falló por lenguaje técnico.
- **La recarga del flujo 5 detecta si se pierde `location.state`.** Al hacer que el detalle lo ignore, el encabezado espera la respuesta REST (500 ms en el navegador), que llega a la par que los ejercicios, y el flujo falla porque ya no hay un momento con el encabezado visible y los ejercicios cargando.
- **El diálogo y Tab.** El flujo 3 comprueba que el diálogo es modal (`:modal`), así que el navegador deja inerte el resto de la página. También comprueba que Tab y Shift+Tab se mueven entre sus dos botones. No comprueba un Tab más allá del último botón: la app corre en un iframe del runner de Cypress, y el foco saldría hacia el runner (en un navegador normal, hacia la barra de direcciones), donde ya no hay nada que revisar en la página.
- **Selectores:** primero por rol y por etiqueta (`findByRole`, `findByLabelText`), como lo usaría una persona. `data-testid` solo en lo que se repite y no tiene un nombre propio: cada tarjeta (`tarjeta-entrenamiento`) y cada fila (`fila-ejercicio`, `fila-plan`, `fila-sesion`). Dentro de cada una se vuelve a buscar por rol y texto.
- **Teclado real** con `cypress-real-events` (`realPress`), por el protocolo de Chrome, no con eventos simulados.

## Linting

`npm run lint` revisa todo el proyecto con ESLint 10. Además de las reglas recomendadas de JavaScript, React Hooks, Testing Library, jest-dom y Cypress, el proyecto tiene **reglas propias** (`eslint.config.js`), cada una con un comentario que explica qué previene:

| Regla | Nivel | Qué previene |
| :--- | :-: | :--- |
| `no-empty` (incluido `catch {}`) y `no-empty-function` | error | Silenciar un fallo: los fallos esperados se registran con `registrarFallo` |
| `no-param-reassign` con `props: true` | error | Reasignar un parámetro o asignar una de sus propiedades |
| `no-restricted-properties` (`innerHTML`, `outerHTML`) y `no-restricted-syntax` (`dangerouslySetInnerHTML`) | error | Insertar HTML armado a mano; el contenido se muestra con componentes de React |
| `no-console`, que permite `warn` y `error` | aviso | Un `console.log` olvidado |
| `capitalized-comments` | aviso | Comentarios que empiezan en minúscula (la regla de ejemplo de la guía). También marca el código comentado, que no debería quedar en el repositorio |
| `sonarjs/no-identical-functions` | error | Funciones idénticas repetidas; se extraen a un helper común |

En VS Code, `.vscode/settings.json` corrige al guardar lo que ESLint puede arreglar solo (`"source.fixAll.eslint": "always"`), como muestra la guía.

**Lo que las reglas no detectan.** Cada regla se comprobó con un archivo temporal que la violaba a propósito. Así se encontraron dos límites:

- `no-param-reassign` detecta `parametros.pagina = 2`, pero **no** `parametros.set('categoria', 'fuerza')`, porque es una llamada a un método.
- `react-hooks/immutability` (activa en las reglas recomendadas) detecta asignar una propiedad a una prop, como `config.tema = 'oscuro'`, pero **no** mutar props o estado con un método, como `items.push(1)`. El análisis del compilador de React sí corre: en las mismas pruebas, `react-hooks/purity` y `react-hooks/set-state-in-render` marcaron sus casos.

Por eso los parámetros de la URL se actualizan siempre sobre una **copia** (`conParametro`, en `src/utils/parametros.js`, que parte de `new URLSearchParams(previos)`), y `src/utils/parametros.test.js` comprueba que los parámetros anteriores no cambian.

## Exclusiones de cobertura

Se mide todo `src/`, también los archivos que ninguna prueba importa. Solo se excluyen 3 archivos, en `collectCoverageFrom` de `jest.config.js`:

| Archivo | Por qué se excluye | Qué lo cubre |
| :--- | :--- | :--- |
| `src/main.jsx` | Es el punto de entrada del navegador: solo llama a `iniciarAplicacion()` | La función de arranque vive en `src/arranque.jsx`, que **sí se mide** y tiene sus propias pruebas en Jest. Además, todas las pruebas de Cypress cargan la app completa |
| `src/mocks/browser.js` | Crea el worker de MSW, que solo existe en el navegador | En Jest se usa `src/mocks/node.js` (`setupServer`) con **los mismos handlers**, que sí se miden. Las pruebas de Cypress usan el worker real |
| `src/config/entorno.js` | Lee `import.meta.env` de Vite, que Jest no entiende. En las pruebas se reemplaza por `test/entorno.jest.js`, así que nunca se ejecuta | Contiene **solo lecturas** de `import.meta.env`, sin lógica. Cualquier valor que se calcule a partir del entorno va en una función que recibe el entorno como parámetro y tiene su prueba |

**Revisión de cobertura (F9).** `npm run test:coverage` da **100 % en las cuatro métricas**: 525 de 525 sentencias, 371 de 371 ramas, 173 de 173 funciones y 438 de 438 líneas. No hay ramas inalcanzables que documentar, ni comentarios `istanbul ignore` en el código: las únicas exclusiones son los 3 archivos de la tabla.

**El umbral del 90 % corta.** Como la cobertura real es 100 %, no se puede probar fijando un umbral por encima del valor real. Por eso se probó al revés, sin tocar `jest.config.js`: se agregó un archivo temporal con 70 funciones sin pruebas. Con las 300 pruebas pasando, Jest informó que las sentencias (78,94 %), las líneas (86,22 %) y las funciones (71,19 %) no alcanzaban el 90 %, y `npm run test:coverage` terminó con el código 1. Así falla también el job de GitHub Actions, que corre ese mismo comando. Sin el archivo, el código volvió a 0.

**Cobertura no es calidad.** El 100 % solo dice que cada línea se ejecutó en alguna prueba, no que una prueba falle si esa línea se rompe. Eso se comprueba aparte, rompiendo el código a propósito (ver [Cómo se comprobó que las pruebas detectan errores](#cómo-se-comprobó-que-las-pruebas-detectan-errores)): varias líneas cubiertas no hacían fallar ninguna prueba hasta que se corrigieron las pruebas.

## Solución de problemas

**En la consola aparece `The FetchEvent for "http://localhost:5173/" resulted in a network error response` y `Failed to fetch` en `mockServiceWorker.js`.** Pasa al reiniciar el servidor de desarrollo de Vite con la app abierta. El Service Worker de MSW deja pasar a la red las peticiones que no son de la API, como la de la propia página. Si en ese momento Vite se está reiniciando, la petición no encuentra servidor y el navegador la informa como un error. No es un error de la aplicación: con el servidor ya levantado no se repite. Si aparece, recarga la página cuando `npm run dev` termine de arrancar.
