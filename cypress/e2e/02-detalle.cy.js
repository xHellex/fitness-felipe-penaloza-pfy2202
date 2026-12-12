// Flujo 2: el detalle de un entrenamiento, comparado con su fixture escrito a mano: el encabezado
// (REST), los ejercicios con sus series (repeticiones o tiempo), el descanso y las calorías (GraphQL)
describe('detalle', () => {
  it('abre un entrenamiento y revisa sus ejercicios, repeticiones y calorías', () => {
    cy.fixture('detalle-tren-superior').then((detalle) => {
      cy.visit('/entrenamientos?categoria=fuerza')
      cy.findByRole('link', { name: detalle.titulo }).click()

      cy.findByRole('heading', { level: 1, name: detalle.titulo }).should('be.visible')
      cy.findByRole('region', { name: 'Datos del entrenamiento' }).should('contain', detalle.categoria).and('contain', detalle.nivel).and('contain', detalle.duracion)

      cy.findByRole('region', { name: 'Ejercicios' }).within(() => {
        cy.findByText(detalle.caloriasTotales).should('be.visible')
        cy.findByText(detalle.equipamiento).should('be.visible')
        cy.findAllByTestId('fila-ejercicio').should('have.length', detalle.ejercicios.length).each((fila, indice) => {
          const ejercicio = detalle.ejercicios[indice]
          cy.wrap(fila).findByRole('heading', { name: ejercicio.nombre }).should('be.visible')
          cy.wrap(fila).should('contain', ejercicio.series).and('contain', `${ejercicio.descanso} · ${ejercicio.calorias}`)
        })
      })

      cy.findByRole('link', { name: 'Volver a los entrenamientos' }).click()
      cy.location('search').should('eq', '?categoria=fuerza')
      cy.findByRole('combobox', { name: 'Categoría' }).should('have.value', 'fuerza')
      cy.findAllByTestId('tarjeta-entrenamiento').should('have.length', 3)
    })
  })
})
