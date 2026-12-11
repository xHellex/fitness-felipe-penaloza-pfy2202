// Se carga antes de cada archivo de pruebas E2E.
// Agrega cy.findByRole, cy.findByLabelText, cy.findByText…: se busca igual que en las pruebas de RTL.
import '@testing-library/cypress/add-commands'
// Eventos reales del navegador (cy.realPress, cy.realClick…) por el protocolo de Chrome, no simulados
import 'cypress-real-events'
import './comandos.js'
