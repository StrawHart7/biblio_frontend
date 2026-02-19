// src/pages/Emprunter.jsx
import { useState } from 'react'
import { adherentService, livreService, empruntService } from '../services'
import { useAuth } from '../context/AuthContext'
import SearchBar from '../components/common/SearchBar'

export default function Emprunter() {
  const { user } = useAuth()

  const [adherentSearch, setAdherentSearch] = useState('')
  const [adherents,      setAdherents]      = useState([])
  const [selectedA,      setSelectedA]      = useState(null)
  const [loadingA,       setLoadingA]       = useState(false)

  const [livreSearch, setLivreSearch] = useState('')
  const [livres,      setLivres]      = useState([])
  const [selectedL,   setSelectedL]   = useState(null)
  const [loadingL,    setLoadingL]    = useState(false)

  const [saving,  setSaving]  = useState(false)
  const [success, setSuccess] = useState(null)
  const [error,   setError]   = useState('')

  const searchAdherents = async (q) => {
    setAdherentSearch(q)
    if (!q.trim()) { setAdherents([]); return }
    setLoadingA(true)
    try {
      const { data } = await adherentService.search(q)
      setAdherents(data)
    } catch { setAdherents([]) }
    finally { setLoadingA(false) }
  }

  const searchLivres = async (q) => {
    setLivreSearch(q)
    if (!q.trim()) { setLivres([]); return }
    setLoadingL(true)
    try {
      const { data } = await livreService.search(q)
      setLivres(data.filter(l => l.exemplairesDisponibles > 0))
    } catch { setLivres([]) }
    finally { setLoadingL(false) }
  }

  const handleValider = async () => {
    if (!selectedA || !selectedL) return
    setSaving(true)
    setError('')
    try {
      const { data } = await empruntService.create({
        idAdherent: selectedA.idAdherent,
        idLivre: selectedL.idLivre,
        idBibliothecaire: user?.id,
      })
      const dateRetour = data.dateRetourPrevue
        ? new Date(data.dateRetourPrevue).toLocaleDateString('fr-FR')
        : '—'
      setSuccess({
        adherent: `${selectedA.prenom} ${selectedA.nom}`,
        livre: selectedL.titre,
        dateRetour,
      })
      // Reset
      setSelectedA(null); setSelectedL(null)
      setAdherents([]);   setLivres([])
      setAdherentSearch(''); setLivreSearch('')
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement de l'emprunt.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Emprunter un livre</div>
        <div className="page-subtitle">Sélectionnez un adhérent et un livre disponible</div>
      </div>

      <div className="page-body">
        {success && (
          <div className="alert alert-success" style={{ fontSize: '1rem' }}>
            ✅ <strong>Emprunt enregistré !</strong><br />
            <strong>{success.livre}</strong> emprunté par <strong>{success.adherent}</strong>.
            Date de retour prévue : <strong>{success.dateRetour}</strong>
            <div style={{ marginTop: 8 }}>
              <button className="btn btn-outline btn-sm" onClick={() => setSuccess(null)}>
                Nouvel emprunt
              </button>
            </div>
          </div>
        )}

        {!success && (
          <>
            {error && <div className="alert alert-danger">{error}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* ── Adhérent ── */}
              <div className="section">
                <div className="section-header">
                  <span className="section-title">1. Adhérent</span>
                  {selectedA && (
                    <button className="btn btn-ghost btn-sm" onClick={() => setSelectedA(null)}>✕ Changer</button>
                  )}
                </div>
                <div className="section-body">
                  {selectedA ? (
                    <div className="select-card selected" style={{ cursor: 'default' }}>
                      <div className="card-name">{selectedA.prenom} {selectedA.nom}</div>
                      <div className="card-meta">{selectedA.email}</div>
                      <div className="card-meta" style={{ marginTop: 6 }}>
                        <span className="badge badge-gray" style={{ marginRight: 6 }}>
                          {selectedA.typeAdherent === 'ENSEIGNANT' ? 'Enseignant' : 'Étudiant'}
                        </span>
                        Quota disponible : <strong>{selectedA.quotaDisponible}</strong>
                      </div>
                      {selectedA.statut === 'SUSPENDU' && (
                        <div className="alert alert-danger" style={{ marginTop: 8, padding: '6px 10px' }}>
                          ⚠️ Compte suspendu
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <SearchBar
                        value={adherentSearch}
                        onChange={searchAdherents}
                        placeholder="Nom, prénom, email…"
                      />
                      {loadingA && <div className="loading-center" style={{ padding: 20 }}><span className="spinner" /></div>}
                      {!loadingA && adherentSearch && adherents.length === 0 && (
                        <div className="empty-state" style={{ padding: 20 }}>
                          <p>Aucun adhérent trouvé</p>
                        </div>
                      )}
                      <div className="cards-grid">
                        {adherents.map(a => (
                          <div key={a.idAdherent} className="select-card" onClick={() => setSelectedA(a)}>
                            <div className="card-name">{a.prenom} {a.nom}</div>
                            <div className="card-meta">{a.email}</div>
                            <div className="card-meta">Quota : {a.quotaDisponible} / {a.quotaMax}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* ── Livre ── */}
              <div className="section">
                <div className="section-header">
                  <span className="section-title">2. Livre disponible</span>
                  {selectedL && (
                    <button className="btn btn-ghost btn-sm" onClick={() => setSelectedL(null)}>✕ Changer</button>
                  )}
                </div>
                <div className="section-body">
                  {selectedL ? (
                    <div className="select-card selected" style={{ cursor: 'default' }}>
                      <div className="card-name">{selectedL.titre}</div>
                      <div className="card-meta">{selectedL.auteur}</div>
                      <div className="card-meta" style={{ marginTop: 6 }}>
                        <span className="badge badge-success">
                          {selectedL.exemplairesDisponibles} disponible(s)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <SearchBar
                        value={livreSearch}
                        onChange={searchLivres}
                        placeholder="Titre, auteur, ISBN…"
                      />
                      {loadingL && <div className="loading-center" style={{ padding: 20 }}><span className="spinner" /></div>}
                      {!loadingL && livreSearch && livres.length === 0 && (
                        <div className="empty-state" style={{ padding: 20 }}>
                          <p>Aucun livre disponible trouvé</p>
                        </div>
                      )}
                      <div className="cards-grid">
                        {livres.map(l => (
                          <div key={l.idLivre} className="select-card" onClick={() => setSelectedL(l)}>
                            <div className="card-name">{l.titre}</div>
                            <div className="card-meta">{l.auteur}</div>
                            <div className="card-meta">Disponibles : {l.exemplairesDisponibles}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ── Valider ── */}
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-success btn-lg"
                disabled={!selectedA || !selectedL || saving || selectedA?.statut === 'SUSPENDU'}
                onClick={handleValider}
              >
                {saving ? <><span className="spinner" /> Enregistrement…</> : '✓ Valider l\'emprunt'}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}