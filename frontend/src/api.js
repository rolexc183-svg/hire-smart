import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hireSmartToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hireSmartToken')
      localStorage.removeItem('hireSmartUser')
      window.dispatchEvent(new Event('hire-smart-session-expired'))
    }
    return Promise.reject(error)
  }
)

export function errorMessage(error) {
  const detail = error.response?.data?.detail
  if (Array.isArray(detail)) {
    return detail.map(item => {
      const field = Array.isArray(item.loc) ? item.loc.filter(part => part !== 'body').join('.') : ''
      return `${field ? `${field}: ` : ''}${item.msg || 'Invalid value'}`
    }).join(' • ')
  }
  return typeof detail === 'string' ? detail : error.message || 'Something went wrong.'
}

export default api
