// src/services/index.js — Tous les services API
import api from './api'

// ─── AUTH ───────────────────────────────────────────────
export const authService = {
  login: (login, motDePasse) =>
    api.post('/auth/login', { login, motDePasse }),
}

// ─── STATS ──────────────────────────────────────────────
export const statsService = {
  get: () => api.get('/stats'),
}

// ─── ADHÉRENTS ──────────────────────────────────────────
export const adherentService = {
  getAll:   ()        => api.get('/adherents'),
  search:   (q)       => api.get(`/adherents/search?q=${encodeURIComponent(q)}`),
  getById:  (id)      => api.get(`/adherents/${id}`),
  create:   (data)    => api.post('/adherents', data),
  update:   (id, data)=> api.put(`/adherents/${id}`, data),
  delete:   (id)      => api.delete(`/adherents/${id}`),
}

// ─── LIVRES ─────────────────────────────────────────────
export const livreService = {
  getAll:        ()        => api.get('/livres'),
  getDisponibles:()        => api.get('/livres/disponibles'),
  search:        (q)       => api.get(`/livres/search?q=${encodeURIComponent(q)}`),
  getById:       (id)      => api.get(`/livres/${id}`),
  getByIsbn:     (isbn)    => api.get(`/livres/isbn/${isbn}`),
  create:        (data)    => api.post('/livres', data),
  update:        (id, data)=> api.put(`/livres/${id}`, data),
  delete:        (id)      => api.delete(`/livres/${id}`),
}

// ─── EMPRUNTS ────────────────────────────────────────────
export const empruntService = {
  getAll:       ()     => api.get('/emprunts'),
  getEnCours:   ()     => api.get('/emprunts/en-cours'),
  getRetards:   ()     => api.get('/emprunts/retards'),
  getByAdherent:(id)   => api.get(`/emprunts/adherent/${id}`),
  create:       (data) => api.post('/emprunts', data),
  retour:       (isbn) => api.post('/emprunts/retour', { isbn }),
}

// ─── CATÉGORIES ──────────────────────────────────────────
export const categorieService = {
  getAll: () => api.get('/categories'),
}

// ─── PÉNALITÉS ───────────────────────────────────────────
export const penaliteService = {
  getAll:     ()   => api.get('/penalites'),
  getImpayees:()   => api.get('/penalites/impayees'),
  payer:      (id) => api.put(`/penalites/${id}/payer`),
}