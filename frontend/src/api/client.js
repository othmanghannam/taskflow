import axios from 'axios'

// Instance axios pour la VRAIE API (utilisée quand VITE_USE_MOCK=false)
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '/api' })

// Avant chaque requête : ajouter le jeton JWT s'il existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Après chaque réponse : un 401 (hors connexion) veut dire session expirée
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.includes('/auth/')
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api
