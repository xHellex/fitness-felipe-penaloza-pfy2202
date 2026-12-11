import '@testing-library/jest-dom'
import { servidor } from '../src/mocks/node.js'

// El "backend" de las pruebas es MSW con los mismos handlers del navegador.
// onUnhandledRequest: 'error' → una petición sin simular hace fallar la prueba.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
  servidor.resetHandlers()
  localStorage.clear()
})
afterAll(() => servidor.close())
