// src/pages/Adherents.jsx
import { useState, useEffect, useCallback } from 'react'
import { adherentService } from '../services'
import Modal from '../components/common/Modal'
import SearchBar from '../components/common/SearchBar'

const EMPTY_FORM = { nom: '', prenom: '', email: '', telephone: '', typeAdherent: 'ETUDIANT', statut: 'ACTIF' }

function AdherentForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || EMPTY_FORM)
  const [errors, setErrors] = useState({})

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.nom.trim())    e.nom    = 'Le nom est requis'
    if (!form.prenom.trim()) e.prenom = 'Le prénom est requis'
    if (!form.email.trim())  e.email  = "L'email est requis"
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email invalide'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) onSave(form)
  }

  const F = ({ name, label, req, ...rest }) => (
    <div className="form-group">
      <label className="form-label">{label} {req && <span className="req">*</span>}</label>
      <input
        className={`form-control${errors[name] ? ' error' : ''}`}
        value={form[name]}
        onChange={e => set(name, e.target.value)}
        {...rest}
      />
      {errors[name] && <div className="form-error">{errors[name]}</div>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <F name="nom"    label="Nom"    req type="text" placeholder="Dupont" />
        <F name="prenom" label="Prénom" req type="text" placeholder="Jean" />
      </div>
      <F name="email"     label="Email"     req type="email" placeholder="jean@univ.fr" />
      <F name="telephone" label="Téléphone"    type="tel"   placeholder="+33 6 00 00 00 00" />

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Type <span className="req">*</span></label>
          <select className="form-control" value={form.typeAdherent} onChange={e => set('typeAdherent', e.target.value)}>
            <option value="ETUDIANT">Étudiant</option>
            <option value="ENSEIGNANT">Enseignant</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Statut <span className="req">*</span></label>
          <select className="form-control" value={form.statut} onChange={e => set('statut', e.target.value)}>
            <option value="ACTIF">Actif</option>
            <option value="SUSPENDU">Suspendu</option>
          </select>
        </div>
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

export default function Adherents() {
  const [adherents, setAdherents] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState('')
  const [modal,     setModal]     = useState(null) // null | 'create' | {edit: adherent}
  const [saving,    setSaving]    = useState(false)
  const [alert,     setAlert]     = useState(null)

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type })
    setTimeout(() => setAlert(null), 4000)
  }

  const fetchAdherents = useCallback(async (q = '') => {
    try {
      const { data } = q
        ? await adherentService.search(q)
        : await adherentService.getAll()
      setAdherents(data)
    } catch {
      showAlert('Erreur lors du chargement des adhérents.', 'danger')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => fetchAdherents(search), 300)
    return () => clearTimeout(t)
  }, [search, fetchAdherents])

  const handleSave = async (form) => {
    setSaving(true)
    try {
      if (modal?.edit) {
        await adherentService.update(modal.edit.idAdherent, form)
        showAlert('Adhérent modifié avec succès.')
      } else {
        await adherentService.create(form)
        showAlert('Adhérent créé avec succès.')
      }
      setModal(null)
      fetchAdherents(search)
    } catch (err) {
      showAlert(err.response?.data?.message || 'Erreur lors de la sauvegarde.', 'danger')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (a) => {
    if (!window.confirm(`Supprimer ${a.prenom} ${a.nom} ?`)) return
    try {
      await adherentService.delete(a.idAdherent)
      showAlert('Adhérent supprimé.')
      fetchAdherents(search)
    } catch {
      showAlert('Impossible de supprimer cet adhérent.', 'danger')
    }
  }

  const statutBadge = (s) => s === 'ACTIF'
    ? <span className="badge badge-success">Actif</span>
    : <span className="badge badge-danger">Suspendu</span>

  return (
    <>
      <div className="page-header">
        <div className="page-title">Adhérents</div>
        <div className="page-subtitle">Gestion des membres de la bibliothèque</div>
      </div>

      <div className="page-body">
        {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

        <div className="table-container">
          <div className="table-toolbar">
            <SearchBar value={search} onChange={setSearch} placeholder="Rechercher un adhérent…" />
            <div className="spacer" />
            <button className="btn btn-primary" onClick={() => setModal('create')}>
              + Ajouter un adhérent
            </button>
          </div>

          {loading ? (
            <div className="loading-center"><span className="spinner" /> Chargement…</div>
          ) : adherents.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">👥</span>
              <p>Aucun adhérent trouvé</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Nom</th><th>Prénom</th><th>Email</th>
                  <th>Type</th><th>Statut</th><th>Quota dispo</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {adherents.map(a => (
                  <tr key={a.idAdherent}>
                    <td><strong>{a.nom}</strong></td>
                    <td>{a.prenom}</td>
                    <td style={{ color: 'var(--text-2)' }}>{a.email}</td>
                    <td>
                      <span className={`badge ${a.typeAdherent === 'ENSEIGNANT' ? 'badge-primary' : 'badge-gray'}`}>
                        {a.typeAdherent === 'ENSEIGNANT' ? 'Enseignant' : 'Étudiant'}
                      </span>
                    </td>
                    <td>{statutBadge(a.statut)}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{a.quotaDisponible}</span>
                      <span style={{ color: 'var(--text-3)' }}> / {a.quotaMax}</span>
                    </td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setModal({ edit: a })}>✏️ Modifier</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(a)}>🗑️</button>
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
          title={modal === 'create' ? 'Ajouter un adhérent' : 'Modifier l\'adhérent'}
          onClose={() => setModal(null)}
        >
          <AdherentForm
            initial={modal?.edit || null}
            onSave={handleSave}
            onCancel={() => setModal(null)}
            saving={saving}
          />
        </Modal>
      )}
    </>
  )
}