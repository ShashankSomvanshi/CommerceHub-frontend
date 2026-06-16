import { useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import DashboardFooter from './components/DashboardFooter.jsx'
import AdminTopNavbar from './components/admin/AdminTopNavbar.jsx'
import AdminDashboardMain from './components/admin/AdminDashboardMain.jsx'
import UserManagementPage from './components/admin/UserManagementPage.jsx'
import AddNewUserPage from './components/admin/AddNewUserPage.jsx'
import EditUserPage from './components/admin/EditUserPage.jsx'
import CategoryManagementPage from './components/admin/CategoryManagementPage.jsx'
import AddCategoryPage from './components/admin/AddCategoryPage.jsx'
import EditCategoryPage from './components/admin/EditCategoryPage.jsx'
import ProductManagementPage from './components/admin/ProductManagementPage.jsx'
import ProductFormPage from './components/admin/ProductFormPage.jsx'
import UserTopNavbar from './components/user/UserTopNavbar.jsx'
import { api, getAuthToken, getAuthUser, prepareSanctumSession } from './api/client.js'
import UserDashboardMain from './components/user/UserDashboardMain.jsx'
import './App.css'

function saveAuthData(data, role = 'user') {
  const token = getAuthToken(data)
  if (token) {
    localStorage.setItem('auth_token', token)
  } else {
    localStorage.removeItem('auth_token')
  }

  const user = getAuthUser(data)
  if (user) {
    localStorage.setItem('auth_user', JSON.stringify(user))
  }

  localStorage.setItem('auth_role', role)
}

function PublicLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      await prepareSanctumSession()

      const response = await api.post('/api/login', {
        email: form.email,
        password: form.password,
      })

      saveAuthData(response.data, 'user')
      if (!getAuthToken(response.data)) {
        setMessage({ type: 'error', text: 'Login succeeded, but the API response did not include an auth token.' })
        return
      }

      window.location.href = '/user/dashboard'
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Login failed. Check your Laravel backend and local URL.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <article className="auth-visual">
          <p className="brand-chip">CatalogHub</p>
          <h1>Welcome back to your catalog workspace.</h1>
          <p className="lead-text">
            Sign in to manage products, orders, and customer updates with a smooth,
            secure dashboard designed for modern teams.
          </p>

          <ul className="feature-list">
            <li>Fast access to your catalog and reports</li>
            <li>Secure admin-ready authentication flow</li>
            <li>Simple, attractive interface for every user</li>
          </ul>

          <div className="mini-card">
            <strong>Need admin access?</strong>
            <span>Use the dedicated admin login page at /admin.</span>
          </div>
        </article>

        <article className="auth-card">
          <p className="eyebrow">User login</p>
          <h2>Sign in to your account</h2>
          <p className="subtext">Use your Laravel-backed account to continue.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </label>

            {message.text ? <p className={`status-message ${message.type}`}>{message.text}</p> : null}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Log in'}
            </button>
          </form>

          <p className="helper-link">
            Don’t have an account? <Link to="/register">Create one</Link>
          </p>
          <p className="helper-link">
            <Link to="/admin">Go to admin login</Link>
          </p>
        </article>
      </section>
    </main>
  )
}

function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    profile_pic: null,
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      if (form.password !== form.confirm_password) {
        setLoading(false)
        setMessage({ type: 'error', text: 'Passwords do not match.' })
        return
      }

      await prepareSanctumSession()

      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        password_confirmation: form.confirm_password,
        role_id: 3,
      }

      if (form.profile_pic) {
        payload.profile_pic = form.profile_pic
      }

      const response = await api.post('/api/register', payload)

      saveAuthData(response.data, 'user')
      setMessage({ type: 'success', text: 'Registration successful. You can now log in.' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Registration failed. Check your Laravel backend route.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <article className="auth-visual">
          <p className="brand-chip">CatalogHub</p>
          <h1>Create your user account.</h1>
          <p className="lead-text">
            Register as a user and start using the catalog platform with a default role ID of 3.
          </p>

          <ul className="feature-list">
            <li>Easy sign-up for customers and users</li>
            <li>Profile picture support</li>
            <li>Role ID 3 assigned by default</li>
          </ul>
        </article>

        <article className="auth-card">
          <p className="eyebrow">User registration</p>
          <h2>Create an account</h2>
          <p className="subtext">Fill in your details to register yourself as a user.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Name
              <input
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                placeholder="john@example.com"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </label>

            <label>
              Phone
              <input
                type="text"
                placeholder="+92 300 1234567"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </label>

            <label>
              Confirm Password
              <input
                type="password"
                placeholder="Re-enter password"
                value={form.confirm_password}
                onChange={(event) => setForm({ ...form, confirm_password: event.target.value })}
                required
              />
            </label>

            <label>
              Profile Pic
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setForm({ ...form, profile_pic: event.target.files?.[0] || null })}
              />
            </label>

            {message.text ? <p className={`status-message ${message.type}`}>{message.text}</p> : null}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Registering...' : 'Create account'}
            </button>
          </form>

          <p className="helper-link">
            Already have an account? <Link to="/">Sign in</Link>
          </p>
        </article>
      </section>
    </main>
  )
}

function AdminLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      await prepareSanctumSession()

      const response = await api.post('/api/admin/login', {
        email: form.email,
        password: form.password,
      })

      saveAuthData(response.data, 'admin')
      if (!getAuthToken(response.data)) {
        setMessage({ type: 'error', text: 'Admin login succeeded, but the API response did not include an auth token.' })
        return
      }

      window.location.href = '/admin/dashboard'
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Admin login failed. Check your Laravel backend.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page admin-page">
      <section className="auth-shell">
        <article className="auth-visual admin-visual">
          <p className="brand-chip">Admin Portal</p>
          <h1>Secure admin access for your Laravel backend.</h1>
          <p className="lead-text">
            This separate route keeps the admin sign-in experience distinct and easy to
            manage for your support and operations team.
          </p>

          <ul className="feature-list">
            <li>Protected admin-only entry point</li>
            <li>Dedicated route at /admin</li>
            <li>Ready for Laravel API authentication</li>
          </ul>
        </article>

        <article className="auth-card admin-card">
          <p className="eyebrow">Admin login</p>
          <h2>Admin sign in</h2>
          <p className="subtext">Use your admin credentials to access the management area.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Admin email
              <input
                type="email"
                placeholder="admin@example.com"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </label>

            {message.text ? <p className={`status-message ${message.type}`}>{message.text}</p> : null}

            <button type="submit" className="submit-btn admin-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in as admin'}
            </button>
          </form>

          <p className="helper-link">
            <Link to="/">Back to user login</Link>
          </p>
        </article>
      </section>
    </main>
  )
}

function UserDashboard() {
  const storedUser = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const userName = storedUser?.name || 'Customer'
  const userRole = storedUser?.role_name || storedUser?.role || 'Customer'

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_role')
    window.location.href = '/'
  }

  return (
    <main className="admin-dashboard-shell user-panel-shell">
      <Sidebar
        adminName={userName}
        adminRole={userRole}
        menuItems={['Dashboard']}
        title="User Panel"
        subtitle="Manage your customer workspace with a simple dashboard view."
      />

      <section className="dashboard-main user-panel-main">
        <UserTopNavbar userName={userName} userRole={userRole} onLogout={handleLogout} />
        <UserDashboardMain />
        <DashboardFooter />
      </section>
    </main>
  )
}

function AdminUsersPage() {
  const storedAdmin = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const adminName = storedAdmin?.name || 'Admin'
  const adminRole = storedAdmin?.role || storedAdmin?.role_name || 'Administrator'

  const menuItems = [
    'Dashboard',
    'User Management',
    'Category Management',
    'Product Management',
    'Sub Admin Management',
    'Role & Permission Management',
    'Profile Settings',
  ]

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_role')
    window.location.href = '/admin'
  }

  return (
    <main className="admin-dashboard-shell admin-panel-shell">
      <Sidebar
        adminName={adminName}
        adminRole={adminRole}
        menuItems={menuItems}
        title="Admin Panel"
        subtitle="Manage users, categories, products, and permissions."
      />

      <section className="dashboard-main admin-panel-main">
        <AdminTopNavbar
          adminName={adminName}
          adminRole={adminRole}
          onLogout={handleLogout}
          actionButton={<Link to="/admin/users/new" className="ghost-btn">Add New User</Link>}
        />
        <UserManagementPage />
        <DashboardFooter />
      </section>
    </main>
  )
}

function AdminCategoriesPage() {
  const storedAdmin = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const adminName = storedAdmin?.name || 'Admin'
  const adminRole = storedAdmin?.role || storedAdmin?.role_name || 'Administrator'

  const menuItems = [
    'Dashboard',
    'User Management',
    'Category Management',
    'Product Management',
    'Sub Admin Management',
    'Role & Permission Management',
    'Profile Settings',
  ]

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_role')
    window.location.href = '/admin'
  }

  return (
    <main className="admin-dashboard-shell admin-panel-shell">
      <Sidebar
        adminName={adminName}
        adminRole={adminRole}
        menuItems={menuItems}
        title="Admin Panel"
        subtitle="Manage users, categories, products, and permissions."
      />

      <section className="dashboard-main admin-panel-main">
        <AdminTopNavbar
          adminName={adminName}
          adminRole={adminRole}
          onLogout={handleLogout}
          actionButton={<Link to="/admin/categories/new" className="ghost-btn">Add Category</Link>}
        />
        <CategoryManagementPage />
        <DashboardFooter />
      </section>
    </main>
  )
}

function AdminProductsPage() {
  const storedAdmin = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const adminName = storedAdmin?.name || 'Admin'
  const adminRole = storedAdmin?.role || storedAdmin?.role_name || 'Administrator'

  const menuItems = [
    'Dashboard',
    'User Management',
    'Category Management',
    'Product Management',
    'Sub Admin Management',
    'Role & Permission Management',
    'Profile Settings',
  ]

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_role')
    window.location.href = '/admin'
  }

  return (
    <main className="admin-dashboard-shell admin-panel-shell">
      <Sidebar
        adminName={adminName}
        adminRole={adminRole}
        menuItems={menuItems}
        title="Admin Panel"
        subtitle="Manage users, categories, products, and permissions."
      />

      <section className="dashboard-main admin-panel-main">
        <AdminTopNavbar
          adminName={adminName}
          adminRole={adminRole}
          onLogout={handleLogout}
          actionButton={<Link to="/admin/products/new" className="ghost-btn">Add Product</Link>}
        />
        <ProductManagementPage />
        <DashboardFooter />
      </section>
    </main>
  )
}

function AdminDashboard() {
  const storedAdmin = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const adminName = storedAdmin?.name || 'Admin'
  const adminRole = storedAdmin?.role || storedAdmin?.role_name || 'Administrator'

  const menuItems = [
    'Dashboard',
    'User Management',
    'Category Management',
    'Product Management',
    'Sub Admin Management',
    'Role & Permission Management',
    'Profile Settings',
  ]

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_role')
    window.location.href = '/admin'
  }

  return (
    <main className="admin-dashboard-shell admin-panel-shell">
      <Sidebar
        adminName={adminName}
        adminRole={adminRole}
        menuItems={menuItems}
        title="Admin Panel"
        subtitle="Manage users, categories, products, and permissions."
      />

      <section className="dashboard-main admin-panel-main">
        <AdminTopNavbar adminName={adminName} adminRole={adminRole} onLogout={handleLogout} />
        <AdminDashboardMain />
        <DashboardFooter />
      </section>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/user/dashboard" element={<UserDashboard />} />
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/users/new" element={<AddNewUserPage />} />
        <Route path="/admin/users/:userId/edit" element={<EditUserPage />} />
        <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        <Route path="/admin/categories/new" element={<AddCategoryPage />} />
        <Route path="/admin/categories/:categoryId/edit" element={<EditCategoryPage />} />
        <Route path="/admin/products" element={<AdminProductsPage />} />
        <Route path="/admin/products/new" element={<ProductFormPage mode="add" />} />
        <Route path="/admin/products/:productId/edit" element={<ProductFormPage mode="edit" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
