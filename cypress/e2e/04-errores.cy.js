// Flujo 4: las fallas simuladas desde la interfaz (?simular=) y un entrenamiento inexistente.
// Los mensajes no usan lenguaje técnico, y solo ofrecen Reintentar cuando reintentar puede servir.
describe('errores', () => {
  it('se recupera de fallas del servicio y orienta ante un entrenamiento inexistente', () => {
    cy.visit('/entrenamientos?simular=servidor')
    cy.findByRole('alert').should('contain', 'El servicio tuvo un problema').sinLenguajeTecnico()
    cy.findByRole('button', { name: 'Reintentar' }).click()
    cy.findByRole('status', { name: 'Cargando entrenamientos…' }).should('be.visible')
    cy.findByRole('alert').should('contain', 'El servicio tuvo un problema')

    cy.findByRole('link', { name: 'Salir del modo demostración' }).click()
    cy.location('search').should('eq', '')
    cy.findByRole('alert').should('not.exist')
    cy.findAllByTestId('tarjeta-entrenamiento').should('have.length.greaterThan', 0)

    cy.visit('/entrenamientos?simular=red')
    cy.findByRole('alert').should('contain', 'Sin conexión').sinLenguajeTecnico()
    cy.findByRole('alert').findByRole('button', { name: 'Reintentar' }).should('be.visible')

    // El error de GraphQL queda en los ejercicios: el encabezado (REST) se sigue viendo
    cy.visit('/entrenamientos/tabata-express?simular=graphql')
    cy.findByRole('heading', { level: 1, name: 'Tabata express' }).should('be.visible')
    cy.findByRole('region', { name: 'Datos del entrenamiento' }).should('contain', '20 min')
    cy.findByRole('region', { name: 'Ejercicios' }).findByRole('alert').should('contain', 'El servicio tuvo un problema').sinLenguajeTecnico()

    cy.visit('/entrenamientos/no-existe')
    cy.findByRole('heading', { level: 1, name: 'Entrenamiento no disponible' }).should('be.visible')
    cy.findByRole('alert').should('contain', 'No encontramos ese entrenamiento').sinLenguajeTecnico()
    cy.findByRole('button', { name: 'Reintentar' }).should('not.exist')
    cy.findByRole('link', { name: 'Ver los entrenamientos' }).click()
    cy.location('pathname').should('eq', '/entrenamientos')
  })
})
