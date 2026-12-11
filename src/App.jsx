import { ApolloProvider } from '@apollo/client/react'
import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import PlantillaSitio from './components/templates/PlantillaSitio.jsx'
import { BASE_URL } from './config/entorno.js'
import { usePlan } from './context/contextosPlan.js'
import PlanProvider from './context/PlanProvider.jsx'
import PaginaDetalle from './pages/PaginaDetalle.jsx'
import PaginaEntrenamientos from './pages/PaginaEntrenamientos.jsx'
import PaginaInicio from './pages/PaginaInicio.jsx'
import PaginaMiPlan from './pages/PaginaMiPlan.jsx'
import PaginaNoEncontrada from './pages/PaginaNoEncontrada.jsx'
import { crearClienteApollo } from './services/graphql/cliente.js'
import { rutaBaseRouter } from './services/rest/urlApi.js'

/** Las rutas de Pulso. Las pruebas las montan con MemoryRouter y PlanProvider (test/renderizar.jsx). */
export function Rutas() {
  const { entrenamientos } = usePlan()

  return (
    <Routes>
      <Route element={<PlantillaSitio enPlan={entrenamientos.length} />}>
        <Route index element={<PaginaInicio />} />
        <Route path="entrenamientos" element={<PaginaEntrenamientos />} />
        <Route path="entrenamientos/:id" element={<PaginaDetalle />} />
        <Route path="mi-plan" element={<PaginaMiPlan />} />
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  )
}

/** La app en el navegador: un cliente Apollo para toda la sesión, el plan y el router en la ruta base del sitio. */
export default function App() {
  const [cliente] = useState(crearClienteApollo)

  return (
    <ApolloProvider client={cliente}>
      <PlanProvider>
        <BrowserRouter basename={rutaBaseRouter(BASE_URL)}>
          <Rutas />
        </BrowserRouter>
      </PlanProvider>
    </ApolloProvider>
  )
}
