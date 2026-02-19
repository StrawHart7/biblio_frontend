// src/pages/Login.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ login: '', motDePasse: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.login || !form.motDePasse) {
      setError('Veuillez remplir tous les champs.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await login(form.login, form.motDePasse)
      if (result.ok) {
        navigate('/dashboard')
      } else {
        setError(result.message || 'Identifiants incorrects.')
      }
    } catch {
      setError('Impossible de joindre le serveur. Vérifiez que le backend est démarré.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-big">📚 BiblioGestion</div>
          <div className="logo-desc">Bibliothèque Universitaire</div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Identifiant <span className="req">*</span></label>
            <input
              className="form-control"
              type="text"
              value={form.login}
              onChange={(e) => setForm({ ...form, login: e.target.value })}
              placeholder="Votre identifiant"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe <span className="req">*</span></label>
            <input
              className="form-control"
              type="password"
              value={form.motDePasse}
              onChange={(e) => setForm({ ...form, motDePasse: e.target.value })}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? <><span className="spinner" /> Connexion…</> : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}