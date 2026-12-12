// Flujo 5: en un teléfono, las vistas desde la cabecera, Atrás y Adelante, la recarga de un detalle
// y una ruta inexistente. En ninguna vista hay desplazamiento horizontal.
describe('móvil', () => {
  it('navega en móvil con el historial y una recarga directa', () => {
    const menu = () => cy.findByRole('navigation', { name: 'Menú principal' })
    const h1 = (name) => cy.findByRole('heading', { level: 1, name }).should('be.visible')
    cy.viewport('iphone-x')

    cy.visit('/')
    h1('Pulso')
    cy.sinDesplazamientoHorizontal()

    menu().findByRole('link', { name: 'Entrenamientos' }).click()
    cy.findAllByTestId('tarjeta-entrenamiento').should('have.length.greaterThan', 0)
    cy.sinDesplazamientoHorizontal()

    cy.findByRole('link', { name: 'Tabata express' }).click()
    cy.findAllByTestId('fila-ejercicio').should('have.length.greaterThan', 0)
    cy.sinDesplazamientoHorizontal()

    menu().findByRole('link', { name: /^Mi plan/ }).click()
    h1('Mi plan')
    cy.sinDesplazamientoHorizontal()

    cy.go('back')
    cy.location('pathname').should('eq', '/entrenamientos/tabata-express')
    h1('Tabata express')
    cy.go('back')
    cy.location('pathname').should('eq', '/entrenamientos')
    cy.findAllByTestId('tarjeta-entrenamiento').should('have.length.greaterThan', 0)
    cy.go('forward')
    h1('Tabata express')

    // Recargar un detalle al que se llegó desde la lista: los datos de la tarjeta siguen en history.state,
    // así que el encabezado aparece de inmediato, mientras los ejercicios (GraphQL) todavía cargan,
    // y no se pide el entrenamiento a la API REST
    cy.reload()
    h1('Tabata express')
    cy.findByRole('region', { name: 'Ejercicios' }).findByRole('status').should('contain', 'Cargando ejercicios…')
    cy.findAllByTestId('fila-ejercicio').should('have.length.greaterThan', 0)
    cy.window().then((ventana) => {
      const pedidas = ventana.performance.getEntriesByType('resource').map((recurso) => new URL(recurso.name).pathname)
      expect(pedidas.filter((ruta) => ruta.includes('/api/entrenamientos')), 'peticiones REST después de recargar').to.deep.equal([])
      expect(pedidas.filter((ruta) => ruta.endsWith('/graphql')), 'peticiones GraphQL después de recargar').to.have.length(1)
    })
    cy.sinDesplazamientoHorizontal()

    cy.visit('/no-existe')
    h1('No encontramos esta página')
    cy.sinDesplazamientoHorizontal()
  })
})
