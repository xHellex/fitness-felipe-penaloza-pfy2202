# Pulso · Seguimiento de entrenamientos

**Actividad sumativa: "Desarrollando componentes frontend con calidad en el código"**, Desarrollo Frontend II (PFY2202), semana 8.
Autor: Felipe Peñaloza.

Aplicación React para seguir entrenamientos: la lista llega por una API REST simulada y el detalle (ejercicios, repeticiones y calorías) por una API GraphQL simulada, ambas con MSW.

> En desarrollo. Este README se completa con los resultados, la API, el linting, las pruebas y las E2E.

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

## Exclusiones de cobertura

Se mide todo `src/`, también los archivos que ninguna prueba importa. Solo se excluyen 3 archivos, en `collectCoverageFrom` de `jest.config.js`:

| Archivo | Por qué se excluye | Qué lo cubre |
| :--- | :--- | :--- |
| `src/main.jsx` | Es el punto de entrada del navegador: solo llama a `iniciarAplicacion()` | La función de arranque vive en `src/arranque.jsx`, que **sí se mide** y tiene sus propias pruebas en Jest. Además, todas las pruebas de Cypress cargan la app completa |
| `src/mocks/browser.js` | Crea el worker de MSW, que solo existe en el navegador | En Jest se usa `src/mocks/node.js` (`setupServer`) con **los mismos handlers**, que sí se miden. Las pruebas de Cypress usan el worker real |
| `src/config/entorno.js` | Lee `import.meta.env` de Vite, que Jest no entiende. En las pruebas se reemplaza por `test/entorno.jest.js`, así que nunca se ejecuta | Contiene **solo lecturas** de `import.meta.env`, sin lógica. Cualquier valor que se calcule a partir del entorno va en una función que recibe el entorno como parámetro y tiene su prueba |

## Solución de problemas

**En la consola aparece `The FetchEvent for "http://localhost:5173/" resulted in a network error response` y `Failed to fetch` en `mockServiceWorker.js`.** Pasa al reiniciar el servidor de desarrollo de Vite con la app abierta. El Service Worker de MSW deja pasar a la red las peticiones que no son de la API, como la de la propia página. Si en ese momento Vite se está reiniciando, la petición no encuentra servidor y el navegador la informa como un error. No es un error de la aplicación: con el servidor ya levantado no se repite. Si aparece, recarga la página cuando `npm run dev` termine de arrancar.
