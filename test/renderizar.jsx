import { ApolloProvider } from '@apollo/client/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { Rutas } from '../src/App.jsx'
import PlanProvider from '../src/context/PlanProvider.jsx'
import { crearClienteApollo } from '../src/services/graphql/cliente.js'

/** MemoryRouter no cambia window.location: este elemento oculto muestra la ruta actual. */
function Ubicacion() {
  const { pathname, search } = useLocation()
  return <div role="note" hidden>{pathname + search}</div>
}

/**
 * Monta las rutas reales de la app con un cliente Apollo nuevo, MSW como servidor y el plan en
 * el localStorage de jsdom (test/setup.js lo limpia después de cada prueba).
 * entrada: una ruta ('/entrenamientos') o { pathname, search, state }, por ejemplo para simular
 * la recarga de un detalle al que se llegó desde la lista (location.state sobrevive en history.state).
 * reloj: la fecha y hora "de ahora" para el plan (registrar sesiones y la semana del progreso).
 */
export function renderizarApp(entrada = '/', { reloj } = {}) {
  const cliente = crearClienteApollo()
  const utils = render(
    <ApolloProvider client={cliente}>
      <PlanProvider reloj={reloj}>
        <MemoryRouter initialEntries={[entrada]}>
          <Rutas />
          <Ubicacion />
        </MemoryRouter>
      </PlanProvider>
    </ApolloProvider>,
  )
  return { usuario: userEvent.setup(), cliente, ...utils }
}

/** La ruta actual con su query string, por ejemplo "/entrenamientos?categoria=fuerza". */
export const ubicacionActual = () => screen.getByRole('note', { hidden: true }).textContent
