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
