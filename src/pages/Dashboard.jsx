// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { statsService } from '../services'
import { useAuth } from '../context/AuthContext'

const STAT_CONFIG = [
  { key: 'empruntsEnCours',   label: 'Emprunts en cours',    icon: '📖', color: 'blue' },
  { key: 'empruntsEnRetard',  label: 'Livres en retard',     icon: '⚠️', color: 'red'  },
  { key: 'livresDisponibles', label: 'Livres disponibles',   icon: '✅', color: 'green' },
  { key: 'adherentsActifs',   label: 'Adhérents actifs',     icon: '👥', color: 'gray' },
  { key: 'penalitesImpayees', label: 'Pénalités impayées',   icon: '💳', color: 'warning' },
  { key: 'empruntsTotal',     label: 'Total emprunts',       icon: '📊', color: 'orange' },
]

const QUICK_LINKS = [
  { to: '/adherents', icon: '👥', label: 'Adhérents' },
  { to: '/livres',    icon: '📚', label: 'Livres' },
  { to: '/emprunter', icon: '↗️', label: 'Emprunter' },
  { to: '/retourner', icon: '↩️', label: 'Retourner' },
  { to: '/penalites', icon: '💳', label: 'Pénalités' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    try {
      const { data } = await statsService.get()
      setStats(data)
    } catch {
      setError('Impossible de charger les statistiques.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 60000) // refresh every minute
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <div className="page-header">
        <div className="page-title">Tableau de bord</div>
        <div className="page-subtitle">
          Bonjour, {user?.prenom} {user?.nom} — {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="page-body">
        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="loading-center">
            <span className="spinner" /> Chargement des statistiques…
          </div>
        ) : (
          <>
            <div className="stats-grid">
              {STAT_CONFIG.map(({ key, label, icon, color }) => {
                const val = stats?.[key] ?? '—'
                const isRed = key === 'empruntsEnRetard' && val > 0
                return (
                  <div key={key} className={`stat-card ${color}`}>
                    <span className="stat-icon">{icon}</span>
                    <div className={`stat-value${isRed ? ' red' : ''}`}>{val}</div>
                    <div className="stat-label">{label}</div>
                  </div>
                )
              })}
            </div>

            <div className="section">
              <div className="section-header">
                <span className="section-title">Accès rapides</span>
              </div>
              <div className="section-body">
                <div className="quick-links">
                  {QUICK_LINKS.map(({ to, icon, label }) => (
                    <Link key={to} to={to} className="quick-link">
                      <span className="ql-icon">{icon}</span>
                      <span className="ql-label">{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}