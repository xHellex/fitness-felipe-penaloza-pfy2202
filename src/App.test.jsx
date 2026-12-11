import { screen } from '@testing-library/react'
import { renderizarApp } from '../test/renderizar.jsx'

describe('App (prueba de humo)', () => {
  test('monta las rutas reales y muestra el inicio', async () => {
    renderizarApp('/')

    expect(await screen.findByRole('heading', { level: 1, name: 'Pulso' })).toBeInTheDocument()
  })
})
