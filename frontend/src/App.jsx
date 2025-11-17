import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import SesionDetail from './pages/SesionDetail'
import AnalisisView from './pages/AnalisisView'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/sesion/:sesionId" element={<SesionDetail />} />
        <Route path="/analisis/:sesionId" element={<AnalisisView />} />
      </Routes>
    </Router>
  )
}

export default App

