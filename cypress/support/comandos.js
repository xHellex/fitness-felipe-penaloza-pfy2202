// Comandos reutilizables: acciones de una persona en Pulso, escritas una sola vez.

/**
 * La vista actual no tiene desplazamiento horizontal: el contenido de la página (scrollWidth)
 * no es más ancho que la ventana visible (clientWidth). Se reintenta hasta que la vista termina de cargar.
 */
Cypress.Commands.add('sinDesplazamientoHorizontal', () => {
  cy.document().its('documentElement').should((html) => {
    expect(html.scrollWidth, `ancho del contenido en ${html.ownerDocument.location.pathname}`).to.be.at.most(html.clientWidth)
  })
})

/**
 * Las tarjetas de la lista coinciden, en orden, con los entrenamientos esperados del fixture:
 * título, categoría y duración. Si una no coincide, el error muestra el texto de esa tarjeta.
 * Se reintenta hasta que la lista termina de cargar o de filtrarse.
 */
Cypress.Commands.add('tarjetasCoinciden', (esperados) => {
  cy.findAllByTestId('tarjeta-entrenamiento').should((tarjetas) => {
    const vistas = [...tarjetas].map((tarjeta, indice) => {
      const texto = tarjeta.textContent
      const { categoria, duracion } = esperados[indice] ?? {}
      return {
        titulo: tarjeta.querySelector('h2').textContent,
        categoria: texto.includes(categoria) ? categoria : texto,
        duracion: texto.includes(duracion) ? duracion : texto,
      }
    })
    expect(vistas).to.deep.equal(esperados)
  })
})
