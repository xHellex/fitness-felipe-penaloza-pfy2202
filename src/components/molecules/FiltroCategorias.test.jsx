import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { CATEGORIAS } from '../../utils/catalogo.js'
import FiltroCategorias from './FiltroCategorias.jsx'

/** El estado lo tiene quien usa el filtro, como la página. */
function ConEstado({ onCategoria = jest.fn() }) {
  const [texto, setTexto] = useState('')
  return <FiltroCategorias categorias={CATEGORIAS} categoria="" onCategoria={onCategoria} texto={texto} onTexto={setTexto} />
}

describe('FiltroCategorias', () => {
  test('ofrece "Todas" y cada categoría con su nombre, y avisa la elegida', async () => {
    const usuario = userEvent.setup()
    const onCategoria = jest.fn()
    render(<ConEstado onCategoria={onCategoria} />)

    const select = screen.getByRole('combobox', { name: 'Categoría' })
    expect(screen.getAllByRole('option').map((opcion) => opcion.textContent)).toEqual(['Todas', ...CATEGORIAS.map((c) => c.nombre)])
    await usuario.selectOptions(select, 'HIIT')
    expect(onCategoria).toHaveBeenCalledWith('hiit')
  })

  test('el botón de solo ícono para borrar la búsqueda tiene nombre y aparece solo con texto', async () => {
    const usuario = userEvent.setup()
    render(<ConEstado />)
    const buscador = screen.getByRole('searchbox', { name: 'Buscar por título' })

    expect(screen.queryByRole('button', { name: 'Borrar la búsqueda' })).not.toBeInTheDocument()
    await usuario.type(buscador, 'yoga')
    await usuario.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }))
    expect(buscador).toHaveValue('')
  })

  test('enviar el formulario (Enter) no recarga la página', async () => {
    const usuario = userEvent.setup()
    render(<ConEstado />)

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar por título' }), 'yoga{Enter}')
    expect(screen.getByRole('searchbox', { name: 'Buscar por título' })).toHaveValue('yoga')
  })
})
