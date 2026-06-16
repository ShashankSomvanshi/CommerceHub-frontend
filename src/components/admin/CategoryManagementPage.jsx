import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client.js'
import { fetchCategories } from '../../api/categories.js'

function CategoryManagementPage() {
  const pageSizeOptions = [5, 10, 25]
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const loadCategories = useCallback(async ({ showLoading = true, resetMessage = true } = {}) => {
    if (showLoading) setLoading(true)
    if (resetMessage) setMessage({ type: '', text: '' })

    try {
      const loadedCategories = await fetchCategories()
      setCategories(loadedCategories)
      setCurrentPage(1)

      if (loadedCategories.length === 0) {
        setMessage({ type: 'info', text: 'No categories returned by the admin API yet.' })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Unable to load categories.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadCategories({ showLoading: false, resetMessage: false })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadCategories])

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Delete this category?')) return

    setLoading(true)

    try {
      await api.delete(`/api/admin/categories/${categoryId}`)
      setMessage({ type: 'success', text: 'Category deleted successfully.' })
      loadCategories()
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Delete failed.',
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredCategories = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return categories

    return categories.filter((category) => (
      String(category.id || '').toLowerCase().includes(query) ||
      String(category.name || category.category_name || '').toLowerCase().includes(query) ||
      String(category.status || '').toLowerCase().includes(query)
    ))
  }, [categories, searchTerm])

  const totalCategories = filteredCategories.length
  const totalPages = Math.max(1, Math.ceil(totalCategories / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const startIndex = totalCategories === 0 ? 0 : (safeCurrentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalCategories)

  const categoryRows = useMemo(
    () => filteredCategories.slice(startIndex, endIndex),
    [endIndex, filteredCategories, startIndex],
  )

  const getCategoryName = (category) => category.name || category.category_name || 'Unnamed category'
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
              <h3>Categories</h3>
            </div>

            <div className="table-tools">
              <label className="table-search">
                Search
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder="Search categories"
                />
              </label>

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
            <p className="subtext">Loading categories...</p>
          ) : categoryRows.length === 0 ? (
            <p className="subtext text-center">No categories found.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table category-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Created</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryRows.map((category) => (
                    <tr key={category.id}>
                      <td className="id-cell">#{category.id}</td>
                      <td>
                        <div className="user-cell">
                          <span className="user-avatar">{getCategoryName(category).slice(0, 1).toUpperCase()}</span>
                          <div>
                            <strong>{getCategoryName(category)}</strong>
                            <small>Category record</small>
                          </div>
                        </div>
                      </td>
                      <td>{formatDate(category.created_at)}</td>
                      <td><span className={`status-badge ${getStatusLabel(category.status).toLowerCase()}`}>{getStatusLabel(category.status)}</span></td>
                      <td className="actions-cell">
                        <div className="action-btn-group">
                          <Link className="mini-btn edit-btn" to={`/admin/categories/${category.id}/edit`}>
                            Edit
                          </Link>
                          <button type="button" className="mini-btn delete-btn" onClick={() => handleDelete(category.id)}>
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
                  Showing <strong>{startIndex + 1}</strong>-<strong>{endIndex}</strong> of <strong>{totalCategories}</strong> categories
                </p>

                <div className="pagination-actions">
                  <button type="button" className="mini-btn" disabled={safeCurrentPage === 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>
                    Previous
                  </button>
                  <span>Page {safeCurrentPage} of {totalPages}</span>
                  <button type="button" className="mini-btn" disabled={safeCurrentPage === totalPages} onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}>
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

export default CategoryManagementPage
