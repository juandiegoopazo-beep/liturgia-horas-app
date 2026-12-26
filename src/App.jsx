import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Semanas from './pages/Semanas'
import Dias from './pages/Dias'
import Horas from './pages/Horas'
import Oficio from './pages/Oficio'
import NoEncontrado from './pages/NoEncontrado'

// Hoja de comparación de partituras: solo en desarrollo (no entra al build de producción)
const CompararPartituras = import.meta.env.DEV ? lazy(() => import('./pages/CompararPartituras')) : null

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Semanas />} />
          <Route path="semana/:semana" element={<Dias />} />
          <Route path="semana/:semana/:dia" element={<Horas />} />
          <Route path="semana/:semana/:dia/:hora" element={<Oficio />} />
          {CompararPartituras && (
            <Route
              path="comparar-partituras"
              element={
                <Suspense fallback={<p className="tenue">Cargando…</p>}>
                  <CompararPartituras />
                </Suspense>
              }
            />
          )}
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
