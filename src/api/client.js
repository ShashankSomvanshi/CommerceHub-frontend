import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export async function prepareSanctumSession() {
  try {
    await api.get('/sanctum/csrf-cookie')
  } catch (error) {
    if (error.response?.status && error.response.status !== 404) {
      throw error
    }
  }
}

const tokenKeys = new Set([
  'token',
  'access_token',
  'accessToken',
  'auth_token',
  'authToken',
  'api_token',
  'apiToken',
  'plain_text_token',
  'plainTextToken',
  'bearer_token',
  'bearerToken',
])

function findToken(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object') return null
  if (seen.has(value)) return null
  seen.add(value)

  for (const [key, item] of Object.entries(value)) {
    if (tokenKeys.has(key) && typeof item === 'string' && item.trim()) {
      return item
    }
  }

  for (const item of Object.values(value)) {
    const token = findToken(item, seen)
    if (token) return token
  }

  return null
}

export function getAuthToken(payload) {
  return findToken(payload)
}

export function getAuthUser(payload) {
  return payload?.user || payload?.data?.user || payload?.data || null
}
