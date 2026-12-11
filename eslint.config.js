import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import pluginCypress from 'eslint-plugin-cypress'
import jestDom from 'eslint-plugin-jest-dom'
import testingLibrary from 'eslint-plugin-testing-library'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // mockServiceWorker.js lo genera `npx msw init`: no se edita ni se revisa
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js', 'cypress/screenshots', 'cypress/videos']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // Configuración (vite, jest, cypress, eslint) y scripts corren en Node
    files: ['*.config.js', 'scripts/**'],
    languageOptions: { globals: globals.node },
  },
  {
    // Pruebas de Jest: describe, test, expect, jest, beforeAll… son globales
    files: ['**/*.test.{js,jsx}', 'test/**'],
    // Calidad de las pruebas: consultas de Testing Library y aserciones de jest-dom bien usadas
    extends: [testingLibrary.configs['flat/react'], jestDom.configs['flat/recommended']],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
    // Fast Refresh no corre en las pruebas: las utilidades exportan componentes y funciones juntos
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Pruebas E2E de Cypress: cy, Cypress y las reglas del plugin (sin cy.wait con milisegundos,
    // sin guardar el resultado de cy.*); describe/it/before vienen de Mocha
    files: ['cypress/**/*.js'],
    extends: [pluginCypress.configs.recommended],
    languageOptions: { globals: globals.mocha },
  },
])
