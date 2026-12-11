// Versión de src/config/entorno.js para Jest (moduleNameMapper en jest.config.js).
// jsdom corre en http://localhost/ y el fetch de Node necesita URLs absolutas.
export const BASE_URL = '/'
export const API_BASE = 'http://localhost/'
export const MODO = 'test'
export const ES_PRODUCCION = false
