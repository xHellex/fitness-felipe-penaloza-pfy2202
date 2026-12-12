// Prueba de humo: va primero y confirma la configuración (el build, vite preview y MSW en el navegador)
describe('humo', () => {
  it('abre la portada y la lista llega desde la API simulada', () => {
    cy.visit('/')
    cy.findByRole('heading', { level: 1, name: 'Pulso' }).should('be.visible')

    cy.findByRole('navigation', { name: 'Menú principal' }).findByRole('link', { name: 'Entrenamientos' }).click()
    cy.location('pathname').should('eq', '/entrenamientos')
    cy.findAllByTestId('tarjeta-entrenamiento').should('have.length.greaterThan', 0)
  })
})
