// Flujo 1: explorar la lista y filtrarla por categoría y por título. Los valores esperados vienen
// de cypress/fixtures, escritos a mano: si el mock cambia por error, esta prueba lo detecta.
describe('explorar', () => {
  it('explora los entrenamientos y los filtra por categoría y título', () => {
    cy.fixture('entrenamientos').then((esperados) => {
      const deFuerza = esperados.filter((entrenamiento) => entrenamiento.categoria === 'Fuerza')

      cy.visit('/')
      cy.findByRole('link', { name: 'Ver entrenamientos' }).click()
      cy.tarjetasCoinciden(esperados)

      cy.findByRole('combobox', { name: 'Categoría' }).select('Fuerza')
      cy.location('search').should('eq', '?categoria=fuerza')
      cy.tarjetasCoinciden(deFuerza)

      cy.findByRole('searchbox', { name: 'Buscar por título' }).type('GLUTEOS')
      cy.tarjetasCoinciden(deFuerza.filter((entrenamiento) => entrenamiento.titulo === 'Piernas y glúteos'))
      cy.findByRole('button', { name: 'Borrar la búsqueda' }).click()

      cy.findByRole('combobox', { name: 'Categoría' }).select('Natación')
      cy.location('search').should('eq', '?categoria=natacion')
      cy.findByText('Todavía no hay entrenamientos de Natación').should('be.visible')
      cy.findAllByTestId('tarjeta-entrenamiento').should('not.exist')

      cy.findByRole('button', { name: 'Ver todas las categorías' }).click()
      cy.location('search').should('eq', '')
      cy.findByRole('combobox', { name: 'Categoría' }).should('have.value', '')
      cy.tarjetasCoinciden(esperados)
    })
  })
})
