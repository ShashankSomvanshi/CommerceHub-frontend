import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Sidebar from '../Sidebar.jsx'
import AdminTopNavbar from './AdminTopNavbar.jsx'
import DashboardFooter from '../DashboardFooter.jsx'
import { api } from '../../api/client.js'

const menuItems = [
  'Dashboard',
  'User Management',
  'Category Management',
  'Product Management',
  'Sub Admin Management',
  'Role & Permission Management',
  'Profile Settings',
]

function AddCategoryPage() {
  const navigate = useNavigate()
  const storedAdmin = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const adminName = storedAdmin?.name || 'Admin'
  const adminRole = storedAdmin?.role || storedAdmin?.role_name || 'Administrator'
  const [form, setForm] = useState({ name: '', status: 'active' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_role')
    window.location.href = '/admin'
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      await api.post('/api/admin/categories', {
        name: form.name,
        status: form.status,
      })
      setMessage({ type: 'success', text: 'Category created successfully.' })
      setTimeout(() => navigate('/admin/categories'), 500)
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Category creation failed.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-dashboard-shell admin-panel-shell">
      <Sidebar adminName={adminName} adminRole={adminRole} menuItems={menuItems} title="Admin Panel" subtitle="Manage users, categories, products, and permissions." />

      <section className="dashboard-main admin-panel-main">
        <AdminTopNavbar adminName={adminName} adminRole={adminRole} onLogout={handleLogout} actionButton={<Link to="/admin/categories" className="ghost-btn">Back to Categories</Link>} />

        <section className="dashboard-main-content admin-main-content">
          <section className="admin-form-section">
            <article className="panel-card admin-form-card">
              <div className="admin-form-head">
                <div>
                  <p className="eyebrow">Category database</p>
                  <h3>Add category</h3>
                  <p className="subtext">Create a category record for catalog organization.</p>
                </div>
              </div>

              <form className="admin-record-form" onSubmit={handleSubmit}>
                <div className="form-grid">
                  <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Enter category name" required /></label>
                  <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select></label>
                </div>

                {message.text ? <p className={`status-message ${message.type}`}>{message.text}</p> : null}

                <div className="form-actions">
                  <button type="submit" className="submit-btn admin-btn" disabled={loading}>{loading ? 'Creating...' : 'Create category'}</button>
                  <Link to="/admin/categories" className="ghost-btn">Cancel</Link>
                </div>
              </form>
            </article>
          </section>
        </section>

        <DashboardFooter />
      </section>
    </main>
  )
}

export default AddCategoryPage
