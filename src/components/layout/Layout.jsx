// src/components/layout/Layout.jsx
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', icon: '📊', label: 'Tableau de bord' },
  { to: '/adherents', icon: '👥', label: 'Adhérents' },
  { to: '/livres',    icon: '📚', label: 'Livres' },
  { to: '/emprunter', icon: '↗️', label: 'Emprunter' },
  { to: '/retourner', icon: '↩️', label: 'Retourner' },
  { to: '/penalites', icon: '💳', label: 'Pénalités' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-title">BiblioGestion</div>
          <div className="logo-sub">Universitaire</div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Navigation</div>
          {NAV_ITEMS.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-name">{user?.prenom} {user?.nom}</div>
          <div className="user-role">Bibliothécaire</div>
          <button className="btn-logout" onClick={handleLogout}>
            ⏻ &nbsp;Déconnexion
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}