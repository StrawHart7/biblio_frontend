// src/pages/Retourner.jsx
import { useState } from 'react'
import { livreService, empruntService } from '../services'

export default function Retourner() {
  const [isbn,      setIsbn]      = useState('')
  const [emprunt,   setEmprunt]   = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [error,     setError]     = useState('')
  const [success,   setSuccess]   = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!isbn.trim()) return
    setLoading(true)
    setError('')
    setEmprunt(null)
    try {
      // On récupère les emprunts en cours pour cet ISBN
      const { data: livre } = await livreService.getByIsbn(isbn.trim())
      if (!livre) { setError('Aucun livre trouvé pour cet ISBN.'); return }

      // On cherche l'emprunt en cours parmi les emprunts en cours
      const { data: encours } = await empruntService.getEnCours()
      const found = encours.find(e =>
        e.isbn === isbn.trim() ||
        String(e.idLivre) === String(livre.idLivre)
      )
      if (!found) {
        setError('Aucun emprunt en cours trouvé pour cet ISBN.')
        return
      }

      // Calcul du retard
      const today = new Date()
      const dateRetour = new Date(found.dateRetourPrevue)
      const retardJours = Math.max(0, Math.floor((today - dateRetour) / (1000 * 60 * 60 * 24)))

      setEmprunt({ ...found, livre, retardJours })
    } catch (err) {
      setError(err.response?.data?.message || 'ISBN introuvable ou aucun emprunt en cours.')
    } finally {
      setLoading(false)
    }
  }

  const handleRetour = async () => {
    setSaving(true)
    setError('')
    try {
      await empruntService.retour(isbn.trim())
      setSuccess(`Retour enregistré avec succès pour "${emprunt.livre?.titre || isbn}".`)
      setEmprunt(null)
      setIsbn('')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du retour.')
    } finally {
      setSaving(false)
    }
  }

  const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—'

  return (
    <>
      <div className="page-header">
        <div className="page-title">Retourner un livre</div>
        <div className="page-subtitle">Saisir l'ISBN pour retrouver l'emprunt</div>
      </div>

      <div className="page-body" style={{ maxWidth: 700 }}>
        {success && (
          <div className="alert alert-success">
            ✅ {success}
            <div style={{ marginTop: 8 }}>
              <button className="btn btn-outline btn-sm" onClick={() => setSuccess('')}>
                Nouveau retour
              </button>
            </div>
          </div>
        )}

        {!success && (
          <>
            {/* Formulaire ISBN */}
            <div className="section">
              <div className="section-header">
                <span className="section-title">Recherche par ISBN</span>
              </div>
              <div className="section-body">
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
                  <input
                    className="form-control"
                    value={isbn}
                    onChange={e => { setIsbn(e.target.value); setEmprunt(null); setError('') }}
                    placeholder="978-…"
                    style={{ flex: 1 }}
                  />
                  <button type="submit" className="btn btn-primary" disabled={loading || !isbn.trim()}>
                    {loading ? <><span className="spinner" /> Recherche…</> : '🔍 Rechercher'}
                  </button>
                </form>
              </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Détails de l'emprunt */}
            {emprunt && (
              <>
                <div className="return-info">
                  <div className="return-row">
                    <span className="label">Adhérent</span>
                    <span className="value">
                      {emprunt.prenomAdherent || emprunt.prenom} {emprunt.nomAdherent || emprunt.nom}
                    </span>
                  </div>
                  <div className="return-row">
                    <span className="label">Livre</span>
                    <span className="value">{emprunt.livre?.titre || emprunt.titreLivre}</span>
                  </div>
                  <div className="return-row">
                    <span className="label">Date d'emprunt</span>
                    <span className="value">{fmt(emprunt.dateEmprunt)}</span>
                  </div>
                  <div className="return-row">
                    <span className="label">Retour prévu</span>
                    <span className="value">{fmt(emprunt.dateRetourPrevue)}</span>
                  </div>
                  {emprunt.retardJours > 0 && (
                    <>
                      <div className="return-row">
                        <span className="label">Retard</span>
                        <span className="value late">⚠️ {emprunt.retardJours} jour(s)</span>
                      </div>
                      <div className="return-row">
                        <span className="label">Pénalité estimée</span>
                        <span className="value late">
                          {(emprunt.retardJours * (emprunt.montantParJour || 0.5)).toFixed(2)} €
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                  <button
                    className={`btn btn-lg ${emprunt.retardJours > 0 ? 'btn-warning' : 'btn-success'}`}
                    onClick={handleRetour}
                    disabled={saving}
                  >
                    {saving
                      ? <><span className="spinner" /> Enregistrement…</>
                      : emprunt.retardJours > 0
                        ? '⚠️ Valider le retour (avec pénalité)'
                        : '✓ Valider le retour'
                    }
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}