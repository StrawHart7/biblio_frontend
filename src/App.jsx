// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Adherents from './pages/Adherents'
import Livres from './pages/Livres'
import Emprunter from './pages/Emprunter'
import Retourner from './pages/Retourner'
import Penalites from './pages/Penalites'

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"  element={<Dashboard />} />
        <Route path="adherents"  element={<Adherents />} />
        <Route path="livres"     element={<Livres />} />
        <Route path="emprunter"  element={<Emprunter />} />
        <Route path="retourner"  element={<Retourner />} />
        <Route path="penalites"  element={<Penalites />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}