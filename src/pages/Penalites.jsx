// src/pages/Penalites.jsx
import { useState, useEffect, useCallback } from 'react'
import { penaliteService } from '../services'

export default function Penalites() {
  const [penalites, setPenalites] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [filter,    setFilter]    = useState('toutes') // toutes | impayees | payees
  const [alert,     setAlert]     = useState(null)

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type })
    setTimeout(() => setAlert(null), 4000)
  }

  const fetchPenalites = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = filter === 'impayees'
        ? await penaliteService.getImpayees()
        : await penaliteService.getAll()
      setPenalites(data)
    } catch {
      showAlert('Erreur lors du chargement des pénalités.', 'danger')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { fetchPenalites() }, [fetchPenalites])

  const handlePayer = async (p) => {
    try {
      await penaliteService.payer(p.idPenalite)
      showAlert('Pénalité marquée comme payée.')
      fetchPenalites()
    } catch {
      showAlert('Erreur lors du paiement.', 'danger')
    }
  }

  const displayed = filter === 'payees'
    ? penalites.filter(p => p.statut === 'PAYEE' || p.estPayee)
    : filter === 'impayees'
      ? penalites.filter(p => p.statut !== 'PAYEE' && !p.estPayee)
      : penalites

  const totalImpaye = penalites
    .filter(p => p.statut !== 'PAYEE' && !p.estPayee)
    .reduce((s, p) => s + (parseFloat(p.montant) || 0), 0)

  const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—'
  const isPaid = (p) => p.statut === 'PAYEE' || p.estPayee

  return (
    <>
      <div className="page-header">
        <div className="page-title">Pénalités</div>
        <div className="page-subtitle">Gestion des amendes de retard</div>
      </div>

      <div className="page-body">
        {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

        {/* Total impayé */}
        {totalImpaye > 0 && (
          <div className="penalite-total">
            <span className="total-label">💳 Total impayé</span>
            <span className="total-value">{totalImpaye.toFixed(2)} €</span>
          </div>
        )}

        <div className="table-container">
          <div className="table-toolbar">
            <div className="filter-tabs">
              {['toutes', 'impayees', 'payees'].map(f => (
                <button
                  key={f}
                  className={`filter-tab${filter === f ? ' active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f === 'toutes' ? 'Toutes' : f === 'impayees' ? 'Impayées' : 'Payées'}
                </button>
              ))}
            </div>
            <div className="spacer" />
            <span style={{ fontSize: '.82rem', color: 'var(--text-2)' }}>
              {displayed.length} pénalité(s)
            </span>
          </div>

          {loading ? (
            <div className="loading-center"><span className="spinner" /> Chargement…</div>
          ) : displayed.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">💳</span>
              <p>Aucune pénalité trouvée</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Adhérent</th><th>Livre / ISBN</th>
                  <th>Montant</th><th>Date</th><th>Statut</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map(p => (
                  <tr key={p.idPenalite} style={{ opacity: isPaid(p) ? .6 : 1 }}>
                    <td>
                      <strong>
                        {p.prenomAdherent || p.prenom} {p.nomAdherent || p.nom}
                      </strong>
                    </td>
                    <td style={{ fontSize: '.85rem' }}>
                      {p.titreLivre || p.titre || '—'}
                      {p.isbn && (
                        <div style={{ fontFamily: 'monospace', fontSize: '.75rem', color: 'var(--text-3)' }}>
                          {p.isbn}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong style={{ color: isPaid(p) ? 'var(--text-2)' : 'var(--danger)' }}>
                        {parseFloat(p.montant || 0).toFixed(2)} €
                      </strong>
                    </td>
                    <td style={{ color: 'var(--text-2)', fontSize: '.85rem' }}>
                      {fmt(p.datePenalite || p.date)}
                    </td>
                    <td>
                      {isPaid(p)
                        ? <span className="badge badge-success">Payée</span>
                        : <span className="badge badge-danger">Impayée</span>
                      }
                    </td>
                    <td>
                      {!isPaid(p) && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handlePayer(p)}
                        >
                          ✓ Marquer payée
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}