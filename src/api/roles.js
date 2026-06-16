import { api } from './client.js'

export function normalizeRoles(payload) {
  const findRoleArray = (value) => {
    if (Array.isArray(value)) {
      return value.some((item) => item && typeof item === 'object' && ('id' in item || 'name' in item || 'role_name' in item))
        ? value
        : null
    }

    if (!value || typeof value !== 'object') return null

    for (const key of ['roles', 'data', 'items', 'result', 'records']) {
      const found = findRoleArray(value[key])
      if (found) return found
    }

    return null
  }

  return findRoleArray(payload) || []
}

export async function fetchRoles() {
  const response = await api.get('/api/admin/roles')

  return normalizeRoles(response.data)
}

export function getRoleId(role) {
  return String(role?.id || role?.role_id || '')
}

export function getRoleName(role) {
  return role?.name || role?.role_name || role?.title || `Role ${getRoleId(role)}`
}
