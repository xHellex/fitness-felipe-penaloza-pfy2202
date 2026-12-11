import { render, screen } from '@testing-library/react'
import App from './App.jsx'

describe('App (prueba de humo de la configuración)', () => {
  test('muestra el nombre de la aplicación', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'Pulso' })).toBeInTheDocument()
  })
})
