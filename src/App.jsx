import { ApolloProvider } from '@apollo/client/react'
import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import PlantillaSitio from './components/templates/PlantillaSitio.jsx'
import { BASE_URL } from './config/entorno.js'
import PaginaDetalle from './pages/PaginaDetalle.jsx'
import PaginaEntrenamientos from './pages/PaginaEntrenamientos.jsx'
import PaginaInicio from './pages/PaginaInicio.jsx'
import PaginaNoEncontrada from './pages/PaginaNoEncontrada.jsx'
import { crearClienteApollo } from './services/graphql/cliente.js'
import { rutaBaseRouter } from './services/rest/urlApi.js'

/** Las rutas de Pulso. Las pruebas las montan con MemoryRouter (test/renderizar.jsx). */
export function Rutas() {
  return (
    <Routes>
      <Route element={<PlantillaSitio />}>
        <Route index element={<PaginaInicio />} />
        <Route path="entrenamientos" element={<PaginaEntrenamientos />} />
        <Route path="entrenamientos/:id" element={<PaginaDetalle />} />
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  )
}

/** La app en el navegador: un cliente Apollo para toda la sesión y el router en la ruta base del sitio. */
export default function App() {
  const [cliente] = useState(crearClienteApollo)

  return (
    <ApolloProvider client={cliente}>
      <BrowserRouter basename={rutaBaseRouter(BASE_URL)}>
        <Rutas />
      </BrowserRouter>
    </ApolloProvider>
  )
}
