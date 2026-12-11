import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DialogoConfirmacion from './DialogoConfirmacion.jsx'

function renderizar(props = {}) {
  const funciones = { onConfirmar: jest.fn(), onCancelar: jest.fn() }
  const elemento = (abierto) => (
    <DialogoConfirmacion abierto={abierto} titulo="¿Vaciar tu plan?" textoConfirmar="Vaciar plan" {...funciones} {...props}>
      Se quitarán los 2 entrenamientos de tu plan.
    </DialogoConfirmacion>
  )
  const { rerender } = render(elemento(false))
  return { ...funciones, abrir: () => rerender(elemento(true)), cerrar: () => rerender(elemento(false)) }
}

describe('DialogoConfirmacion (<dialog> nativo)', () => {
  test('cerrado no se muestra; abierto es un diálogo modal con su título, su descripción y el foco en Cancelar', () => {
    const { abrir } = renderizar()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    abrir()
    const dialogo = screen.getByRole('dialog', { name: '¿Vaciar tu plan?' })
    expect(dialogo).toHaveAttribute('open')
    expect(dialogo).toHaveAccessibleDescription('Se quitarán los 2 entrenamientos de tu plan.')
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
  })

  test('Confirmar y Cancelar llaman cada uno a su función', async () => {
    const usuario = userEvent.setup()
    const { abrir, onConfirmar, onCancelar } = renderizar()
    abrir()

    await usuario.click(screen.getByRole('button', { name: 'Vaciar plan' }))
    expect(onConfirmar).toHaveBeenCalledTimes(1)
    expect(onCancelar).not.toHaveBeenCalled()

    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancelar).toHaveBeenCalledTimes(1)
  })

  test('cerrarlo por fuera de los botones (Escape) cuenta como cancelar', () => {
    const { abrir, onCancelar, onConfirmar } = renderizar()
    abrir()

    // El navegador cierra el <dialog> con Escape y avisa con el evento close (Cypress lo prueba con la tecla real)
    fireEvent(screen.getByRole('dialog'), new Event('close'))
    expect(onCancelar).toHaveBeenCalledTimes(1)
    expect(onConfirmar).not.toHaveBeenCalled()
  })

  test('al pasar a cerrado (por ejemplo, después de confirmar), se cierra sin contar como cancelar', () => {
    const { abrir, cerrar, onCancelar } = renderizar()
    abrir()
    cerrar()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onCancelar).not.toHaveBeenCalled()
  })
})
