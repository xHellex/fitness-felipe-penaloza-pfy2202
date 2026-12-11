import { ApolloProvider } from '@apollo/client/react'
import { crearClienteApollo } from '../src/services/graphql/cliente.js'

/** Wrapper para renderHook con Apollo. Cada llamada crea un cliente nuevo: la caché no pasa de una prueba a otra. */
export function envoltorioApollo(cliente = crearClienteApollo()) {
  return function ProveedorApollo({ children }) {
    return <ApolloProvider client={cliente}>{children}</ApolloProvider>
  }
}
