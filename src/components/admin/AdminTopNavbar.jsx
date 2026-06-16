import { useState } from 'react'

function AdminTopNavbar({ adminName, adminRole, onLogout, actionButton }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = (adminName || 'Admin')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="topbar admin-topbar">
      <div>
        <p className="eyebrow">Admin overview</p>
        <h1>Welcome, {adminName}</h1>
        <p className="subtext">{adminRole || 'Administrator'}</p>
      </div>

      <div className="topbar-actions">
        {actionButton ? <div className="topbar-action-btn">{actionButton}</div> : null}

        <div className="profile-menu-wrap">
          <button
            type="button"
            className="profile-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="profile-avatar">{initials}</span>
            <span className="profile-meta">
              <strong>{adminName}</strong>
              <small>{adminRole || 'Administrator'}</small>
            </span>
            <span className="caret">⌄</span>
          </button>

          {menuOpen ? (
            <div className="profile-dropdown">
              <button type="button">Profile</button>
              <button type="button">Settings</button>
              <button type="button" className="logout-btn" onClick={onLogout}>
                Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export default AdminTopNavbar
