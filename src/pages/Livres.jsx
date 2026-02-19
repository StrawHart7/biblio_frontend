// src/pages/Livres.jsx
import { useState, useEffect, useCallback } from 'react'
import { livreService, categorieService } from '../services'
import Modal from '../components/common/Modal'
import SearchBar from '../components/common/SearchBar'

const EMPTY_FORM = { titre: '', auteur: '', isbn: '', nombreExemplaires: 1, idCategorie: '' }

function LivreForm({ initial, categories, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial
    ? { titre: initial.titre, auteur: initial.auteur, isbn: initial.isbn || '', nombreExemplaires: initial.nombreExemplaires || 1, idCategorie: initial.idCategorie || '' }
    : EMPTY_FORM
  )
  const [errors, setErrors] = useState({})
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.titre.trim())          e.titre  = 'Le titre est requis'
    if (!form.auteur.trim())         e.auteur = "L'auteur est requis"
    if (!form.idCategorie)           e.idCategorie = 'La catégorie est requise'
    if (form.nombreExemplaires < 1)  e.nombreExemplaires = 'Minimum 1 exemplaire'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) onSave(form)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Titre <span className="req">*</span></label>
        <input className={`form-control${errors.titre ? ' error' : ''}`} value={form.titre}
          onChange={e => set('titre', e.target.value)} placeholder="Titre du livre" />
        {errors.titre && <div className="form-error">{errors.titre}</div>}
      </div>

      <div className="form-group">
        <label className="form-label">Auteur <span className="req">*</span></label>
        <input className={`form-control${errors.auteur ? ' error' : ''}`} value={form.auteur}
          onChange={e => set('auteur', e.target.value)} placeholder="Nom de l'auteur" />
        {errors.auteur && <div className="form-error">{errors.auteur}</div>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">ISBN</label>
          <input className="form-control" value={form.isbn}
            onChange={e => set('isbn', e.target.value)} placeholder="978-…" />
        </div>
        <div className="form-group">
          <label className="form-label">Exemplaires <span className="req">*</span></label>
          <input className={`form-control${errors.nombreExemplaires ? ' error' : ''}`}
            type="number" min="1" value={form.nombreExemplaires}
            onChange={e => set('nombreExemplaires', parseInt(e.target.value) || 1)} />
          {errors.nombreExemplaires && <div className="form-error">{errors.nombreExemplaires}</div>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Catégorie <span className="req">*</span></label>
        <select className={`form-control${errors.idCategorie ? ' error' : ''}`}
          value={form.idCategorie} onChange={e => set('idCategorie', e.target.value)}>
          <option value="">— Sélectionner —</option>
          {categories.map(c => (
            <option key={c.idCategorie} value={c.idCategorie}>{c.nomCategorie || c.nom}</option>
          ))}
        </select>
        {errors.idCategorie && <div className="form-error">{errors.idCategorie}</div>}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <><span className="spinner" /> Enregistrement…</> : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}

export default function Livres() {
  const [livres,      setLivres]      = useState([])
  const [categories,  setCategories]  = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [filter,      setFilter]      = useState('tous') // 'tous' | 'disponibles'
  const [modal,       setModal]       = useState(null)
  const [saving,      setSaving]      = useState(false)
  const [alert,       setAlert]       = useState(null)

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type })
    setTimeout(() => setAlert(null), 4000)
  }

  useEffect(() => {
    categorieService.getAll().then(r => setCategories(r.data)).catch(() => {})
  }, [])

  const fetchLivres = useCallback(async () => {
    setLoading(true)
    try {
      let data
      if (search) {
        ({ data } = await livreService.search(search))
      } else if (filter === 'disponibles') {
        ({ data } = await livreService.getDisponibles())
      } else {
        ({ data } = await livreService.getAll())
      }
      setLivres(data)
    } catch {
      showAlert('Erreur lors du chargement des livres.', 'danger')
    } finally {
      setLoading(false)
    }
  }, [search, filter])

  useEffect(() => {
    const t = setTimeout(fetchLivres, 300)
    return () => clearTimeout(t)
  }, [fetchLivres])

  const handleSave = async (form) => {
    setSaving(true)
    try {
      if (modal?.edit) {
        await livreService.update(modal.edit.idLivre, form)
        showAlert('Livre modifié.')
      } else {
        await livreService.create(form)
        showAlert('Livre ajouté.')
      }
      setModal(null)
      fetchLivres()
    } catch (err) {
      showAlert(err.response?.data?.message || 'Erreur lors de la sauvegarde.', 'danger')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (l) => {
    if (!window.confirm(`Supprimer "${l.titre}" ?`)) return
    try {
      await livreService.delete(l.idLivre)
      showAlert('Livre supprimé.')
      fetchLivres()
    } catch {
      showAlert('Impossible de supprimer ce livre.', 'danger')
    }
  }

  const getCatName = (id) => {
    const c = categories.find(c => c.idCategorie === id)
    return c ? (c.nomCategorie || c.nom) : '—'
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Livres</div>
        <div className="page-subtitle">Catalogue de la bibliothèque</div>
      </div>

      <div className="page-body">
        {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

        <div className="table-container">
          <div className="table-toolbar">
            <SearchBar value={search} onChange={setSearch} placeholder="Titre, auteur, ISBN…" />
            <div className="filter-tabs">
              <button className={`filter-tab${filter === 'tous' ? ' active' : ''}`}
                onClick={() => setFilter('tous')}>Tous</button>
              <button className={`filter-tab${filter === 'disponibles' ? ' active' : ''}`}
                onClick={() => setFilter('disponibles')}>Disponibles</button>
            </div>
            <div className="spacer" />
            <button className="btn btn-primary" onClick={() => setModal('create')}>
              + Ajouter un livre
            </button>
          </div>

          {loading ? (
            <div className="loading-center"><span className="spinner" /> Chargement…</div>
          ) : livres.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📚</span>
              <p>Aucun livre trouvé</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Titre</th><th>Auteur</th><th>ISBN</th>
                  <th>Catégorie</th><th>Disponibles</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {livres.map(l => (
                  <tr key={l.idLivre}>
                    <td><strong>{l.titre}</strong></td>
                    <td>{l.auteur}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.82rem', color: 'var(--text-2)' }}>
                      {l.isbn || '—'}
                    </td>
                    <td>
                      <span className="badge badge-gray">
                        {l.nomCategorie || getCatName(l.idCategorie)}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: l.exemplairesDisponibles > 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {l.exemplairesDisponibles ?? '—'}
                      </span>
                      <span style={{ color: 'var(--text-3)' }}> / {l.nombreExemplaires}</span>
                    </td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setModal({ edit: l })}>✏️</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(l)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title={modal === 'create' ? 'Ajouter un livre' : 'Modifier le livre'}
          onClose={() => setModal(null)}
        >
          <LivreForm
            initial={modal?.edit || null}
            categories={categories}
            onSave={handleSave}
            onCancel={() => setModal(null)}
            saving={saving}
          />
        </Modal>
      )}
    </>
  )
}