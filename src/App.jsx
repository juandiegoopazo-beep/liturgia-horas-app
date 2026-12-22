import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Semanas from './pages/Semanas'
import Dias from './pages/Dias'
import Horas from './pages/Horas'
import Oficio from './pages/Oficio'
import NoEncontrado from './pages/NoEncontrado'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Semanas />} />
          <Route path="semana/:semana" element={<Dias />} />
          <Route path="semana/:semana/:dia" element={<Horas />} />
          <Route path="semana/:semana/:dia/:hora" element={<Oficio />} />
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
