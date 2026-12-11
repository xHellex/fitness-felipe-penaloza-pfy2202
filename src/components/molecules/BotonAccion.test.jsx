import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ACCIONES } from '../../utils/acciones.js'
import BotonAccion from './BotonAccion.jsx'

describe('BotonAccion', () => {
  test.each(['agregar', 'registrar'])('"%s" muestra el texto de ACCIONES, se nombra con el entrenamiento y responde al clic', async (accion) => {
    const usuario = userEvent.setup()
    const onClick = jest.fn()
    render(<BotonAccion accion={accion} nombre="Tabata express" onClick={onClick} />)

    // En Mi plan hay un "Registrar sesión" por fila: el nombre accesible dice de qué entrenamiento es
    const boton = screen.getByRole('button', { name: `${ACCIONES[accion].texto}: Tabata express` })
    expect(boton).toHaveTextContent(ACCIONES[accion].texto)
    await usuario.click(boton)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('"En tu plan" está deshabilitado: no se puede agregar dos veces', async () => {
    const usuario = userEvent.setup()
    const onClick = jest.fn()
    render(<BotonAccion accion="enPlan" nombre="Tabata express" onClick={onClick} />)

    const boton = screen.getByRole('button', { name: 'En tu plan: Tabata express' })
    expect(boton).toBeDisabled()
    await usuario.click(boton)
    expect(onClick).not.toHaveBeenCalled()
  })

  test('el botón de solo ícono tiene un nombre accesible con la acción y el entrenamiento', async () => {
    const usuario = userEvent.setup()
    const onClick = jest.fn()
    render(<BotonAccion accion="quitar" nombre="Tabata express" onClick={onClick} />)

    const boton = screen.getByRole('button', { name: 'Quitar del plan: Tabata express' })
    expect(boton).toHaveAttribute('aria-label', 'Quitar del plan: Tabata express')
    expect(boton).not.toHaveTextContent('Quitar')
    await usuario.click(boton)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('los textos de las acciones salen solo de ACCIONES', () => {
    expect(Object.values(ACCIONES).map((accion) => accion.texto)).toEqual(['Agregar al plan', 'En tu plan', 'Registrar sesión', 'Quitar del plan'])
  })
})
