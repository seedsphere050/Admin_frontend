import axios from 'axios'

const BASE_URL = 'http://127.0.0.1:8001/api/'

const api = axios.create({
  baseURL: BASE_URL,
})

// Attach admin token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_data')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Admin Auth ────────────────────────────────────────────────────
export const adminLogin = (email, password) =>
  api.post('/admin/login/', { email, password })

// ── Dashboard ─────────────────────────────────────────────────────
export const getDashboardStats = () => api.get('/admin/stats/')

// ── Users ─────────────────────────────────────────────────────────
export const getUsers = () => api.get('/admin/users/')
export const deleteUser = (id) => api.delete(`/admin/users/${id}/`)

// ── Diseases ──────────────────────────────────────────────────────
export const getDiseases = () => api.get('/admin/diseases/')
export const deleteDisease = (id) => api.delete(`/admin/diseases/${id}/`)

// ── Plants ────────────────────────────────────────────────────────
export const getPlants = () => api.get('/plants/')
export const getPlant = (id) => api.get(`/plants/${id}/`)
export const createPlant = (formData) =>
  api.post('/admin/plants/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const updatePlant = (id, data) => api.patch(`/admin/plants/${id}/`, data)
export const deletePlant = (id) => api.delete(`/admin/plants/delete/${id}/`)

export default api
