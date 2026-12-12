// Flujo 3: Mi plan. Se agrega desde cada detalle (la tarjeta solo muestra "En tu plan") y el progreso
// esperado se calcula desde el fixture: sesiones, minutos y calorías.
describe('plan', () => {
  it('agrega entrenamientos al plan, registra una sesión y ve su progreso', () => {
    cy.fixture('plan').then(({ entrenamientos }) => {
      const minutos = entrenamientos.reduce((total, { duracionMinutos }) => total + duracionMinutos, 0)
      const calorias = entrenamientos.reduce((total, { caloriasTotales }) => total + caloriasTotales, 0)
      // Menos de una hora y de mil calorías: se muestran como "50 min" y "390 kcal"
      const progresoEsperado = [String(entrenamientos.length), `${minutos} min`, `${calorias} kcal`]
      const enlaceMiPlan = () => cy.findByRole('navigation', { name: 'Menú principal' }).findByRole('link', { name: /^Mi plan/ })

      cy.visit('/entrenamientos')
      entrenamientos.forEach(({ titulo }, indice) => {
        cy.findByRole('link', { name: titulo }).click()
        cy.findByRole('button', { name: `Agregar al plan: ${titulo}` }).click()
        cy.findByRole('button', { name: `En tu plan: ${titulo}` }).should('be.disabled')
        enlaceMiPlan().should('contain', `${indice + 1} en el plan`)
        cy.findByRole('link', { name: 'Volver a los entrenamientos' }).click()
        cy.contains('[data-testid="tarjeta-entrenamiento"]', titulo).should('contain', 'En tu plan')
      })

      enlaceMiPlan().click()
      for (const { titulo } of entrenamientos) {
        cy.findByRole('button', { name: `Registrar sesión: ${titulo}` }).click()
        cy.findByRole('status').should('contain', `Registraste una sesión de ${titulo}.`)
      }
      cy.progresoDeLaSemana().should('deep.equal', progresoEsperado)

      // El plan y las sesiones siguen ahí después de recargar (localStorage)
      cy.reload()
      cy.findAllByTestId('fila-plan').should('have.length', entrenamientos.length)
      cy.findAllByTestId('fila-sesion').should('have.length', entrenamientos.length)
      cy.progresoDeLaSemana().should('deep.equal', progresoEsperado)

      // El <dialog> real con el teclado. Es modal (:modal): el navegador deja inerte el resto de la página,
      // así que Tab y Shift+Tab solo recorren sus botones. Un Tab más allá del último saldría del iframe
      // de la app hacia el runner de Cypress (en el navegador, a la barra de direcciones): no se puede comprobar aquí
      cy.findByRole('button', { name: 'Vaciar plan' }).click()
      cy.findByRole('dialog', { name: '¿Vaciar tu plan?' }).should('be.visible').and('match', ':modal')
      cy.focused().should('have.text', 'Cancelar')
      cy.realPress('Tab')
      cy.focused().should('have.text', 'Vaciar plan').closest('dialog').should('exist')
      cy.realPress(['Shift', 'Tab'])
      cy.focused().should('have.text', 'Cancelar').closest('dialog').should('exist')
      cy.realPress('Escape')
      // Cerrado, el <dialog> no tiene rol accesible: se busca por su etiqueta
      cy.get('dialog').should('not.be.visible')
      cy.focused().should('have.text', 'Vaciar plan')
      cy.findAllByTestId('fila-plan').should('have.length', entrenamientos.length)

      cy.findByRole('button', { name: 'Vaciar plan' }).click()
      cy.findByRole('dialog').findByRole('button', { name: 'Vaciar plan' }).click()
      cy.findByText('Tu plan está vacío').should('be.visible')
      cy.findByRole('heading', { level: 1, name: 'Mi plan' }).should('have.focus')
      cy.findAllByTestId('fila-sesion').should('have.length', entrenamientos.length)
      enlaceMiPlan().should('not.contain', 'en el plan')
    })
  })
})
