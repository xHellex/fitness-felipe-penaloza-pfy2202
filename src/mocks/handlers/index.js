import { handlersRest } from './rest.js'

// Handlers de la API simulada, compartidos por el navegador (browser.js) y las pruebas (node.js)
export const handlers = [...handlersRest]
