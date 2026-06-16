import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client.js'
import { fetchRoles, getRoleId, getRoleName } from '../../api/roles.js'

function UserManagementPage() {
  const pageSizeOptions = [5, 10, 25]
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [roles, setRoles] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const normalizeUsers = (payload) => {
    const findUserArray = (value) => {
      if (Array.isArray(value)) {
        return value.some((item) => item && typeof item === 'object' && ('id' in item || 'name' in item || 'email' in item))
          ? value
          : null
      }

      if (!value || typeof value !== 'object') return null

      for (const key of ['users', 'data', 'items', 'result', 'records']) {
        const found = findUserArray(value[key])
        if (found) return found
      }

      return null
    }

    if (Array.isArray(payload)) return payload

    const direct = ['data', 'users', 'items', 'result', 'records']
      .map((key) => payload?.[key])
      .find((value) => Array.isArray(value))

    if (direct) return direct

    const nested = findUserArray(payload)
    if (nested) return nested

    return []
  }

  const fetchUsers = useCallback(async ({ showLoading = true, resetMessage = true } = {}) => {
    if (showLoading) {
      setLoading(true)
    }

    if (resetMessage) {
      setMessage({ type: '', text: '' })
    }

    try {
      const response = await api.get('/api/admin/users')
     

      const parsedUsers = normalizeUsers(response.data)
      setUsers(parsedUsers)
      setCurrentPage(1)

      if (parsedUsers.length === 0) {
        setMessage({ type: 'info', text: 'No users returned by the admin API yet.' })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Unable to load users.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchUsers({ showLoading: false, resetMessage: false })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [fetchUsers])

  useEffect(() => {
    let ignore = false

    const loadRoles = async () => {
      try {
        const loadedRoles = await fetchRoles()

        if (!ignore) {
          setRoles(loadedRoles)
        }
      } catch (error) {
        if (!ignore) {
          setMessage({
            type: 'error',
            text: error.response?.data?.message || 'Unable to load roles.',
          })
        }
      }
    }

    loadRoles()

    return () => {
      ignore = true
    }
  }, [])

  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this user?')) return

    setLoading(true)

    try {
      await api.delete(`/api/admin/users/${userId}`)
      setMessage({ type: 'success', text: 'User deleted successfully.' })
      fetchUsers()
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Delete failed.',
      })
    } finally {
      setLoading(false)
    }
  }

  const totalUsers = users.length
  const totalPages = Math.max(1, Math.ceil(totalUsers / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const startIndex = totalUsers === 0 ? 0 : (safeCurrentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalUsers)

  const usersRows = useMemo(
    () => users.slice(startIndex, endIndex),
    [endIndex, startIndex, users],
  )

  const getRoleLabel = (user) => {
    const matchedRole = roles.find((role) => getRoleId(role) === String(user.role_id))

    return user.role_name || user.role || (matchedRole ? getRoleName(matchedRole) : `Role ${user.role_id || ''}`.trim())
  }
  const getStatusLabel = (status) => status || 'active'
  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Intl.DateTimeFormat('en', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(date))
  }

  return (
    <section className="dashboard-main-content admin-main-content">

      <section className="admin-data-section">
        <article className="panel-card data-panel-card">
          <div className="panel-head data-panel-head">
            <div>
              <p className="eyebrow">Database table</p>
              <h3>Users</h3>
            </div>

            <div className="table-tools">
              <label>
                Rows
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value))
                    setCurrentPage(1)
                  }}
                >
                  {pageSizeOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {message.text ? <p className={`status-message ${message.type}`}>{message.text}</p> : null}

          {loading ? (
            <p className="subtext">Loading users...</p>
          ) : usersRows.length === 0 ? (
            <p className="subtext text-center">No users found. Check the admin API response or login status.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersRows.map((user) => (
                    <tr key={user.id}>
                      <td className="id-cell">#{user.id}</td>
                      <td>
                        <div className="user-cell">
                          <span className="user-avatar">{(user.name || 'U').slice(0, 1).toUpperCase()}</span>
                          <div>
                            <strong>{user.name || 'Unnamed user'}</strong>
                            <small>{user.profile_image ? 'Profile image added' : 'No profile image'}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="contact-cell">
                          <span>{user.email || 'No email'}</span>
                          <small>{user.phone || user.phone_no || 'No phone'}</small>
                        </div>
                      </td>
                      <td><span className="role-badge">{getRoleLabel(user)}</span></td>
                      <td><span className={`status-badge ${getStatusLabel(user.status).toLowerCase()}`}>{getStatusLabel(user.status)}</span></td>
                      <td>{formatDate(user.created_at)}</td>
                      <td className="actions-cell">
                        <div className="action-btn-group">
                          <Link className="mini-btn edit-btn" to={`/admin/users/${user.id}/edit`}>
                            Update
                          </Link>
                          <button type="button" className="mini-btn delete-btn" onClick={() => handleDelete(user.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="table-pagination">
                <p>
                  Showing <strong>{startIndex + 1}</strong>-<strong>{endIndex}</strong> of <strong>{totalUsers}</strong> users
                </p>

                <div className="pagination-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  >
                    Previous
                  </button>
                  <span>Page {safeCurrentPage} of {totalPages}</span>
                  <button
                    type="button"
                    className="mini-btn"
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </article>

      </section>
    </section>
  )
}

export default UserManagementPage
