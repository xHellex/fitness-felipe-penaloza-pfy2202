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

Por eso los parámetros de la URL se actualizan siempre sobre una **copia** (`new URLSearchParams(previos)`), y una prueba de React Testing Library comprueba que los parámetros anteriores no cambian.

## Exclusiones de cobertura

Se mide todo `src/`, también los archivos que ninguna prueba importa. Solo se excluyen 3 archivos, en `collectCoverageFrom` de `jest.config.js`:

| Archivo | Por qué se excluye | Qué lo cubre |
| :--- | :--- | :--- |
| `src/main.jsx` | Es el punto de entrada del navegador: solo llama a `iniciarAplicacion()` | La función de arranque vive en `src/arranque.jsx`, que **sí se mide** y tiene sus propias pruebas en Jest. Además, todas las pruebas de Cypress cargan la app completa |
| `src/mocks/browser.js` | Crea el worker de MSW, que solo existe en el navegador | En Jest se usa `src/mocks/node.js` (`setupServer`) con **los mismos handlers**, que sí se miden. Las pruebas de Cypress usan el worker real |
| `src/config/entorno.js` | Lee `import.meta.env` de Vite, que Jest no entiende. En las pruebas se reemplaza por `test/entorno.jest.js`, así que nunca se ejecuta | Contiene **solo lecturas** de `import.meta.env`, sin lógica. Cualquier valor que se calcule a partir del entorno va en una función que recibe el entorno como parámetro y tiene su prueba |

## Solución de problemas

**En la consola aparece `The FetchEvent for "http://localhost:5173/" resulted in a network error response` y `Failed to fetch` en `mockServiceWorker.js`.** Pasa al reiniciar el servidor de desarrollo de Vite con la app abierta. El Service Worker de MSW deja pasar a la red las peticiones que no son de la API, como la de la propia página. Si en ese momento Vite se está reiniciando, la petición no encuentra servidor y el navegador la informa como un error. No es un error de la aplicación: con el servidor ya levantado no se repite. Si aparece, recarga la página cuando `npm run dev` termine de arrancar.
