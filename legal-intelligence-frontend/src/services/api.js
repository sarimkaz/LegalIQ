// src/services/api.js
import axios from 'axios'

const API = axios.create({ baseURL: 'http://localhost:8000/api' })

export const uploadJudgment = (formData) => API.post('/upload', formData)
export const getCase = (id) => API.get(`/case/${id}`)
export const searchCases = (params) => API.get('/search', { params })
export const getSimilar = (id) => API.get(`/similar/${id}`)
export const translateCase = (case_id, language) =>
  API.post(`/translate?case_id=${case_id}&language=${language}`)
export const getCitations = (id) => API.get(`/citations/${id}`)
export const getJudge = (name) => API.get(`/judge/${name}`)
export const predictOutcome = (id) => API.get(`/predict/${id}`)
export const getDraft = (id, side) => API.get(`/draft/${id}?side=${side}`)
export const createWatchlist = (params) => API.post('/watchlist', null, { params })
export const getWatchlist = (user_id) => API.get(`/watchlist/${user_id}`)