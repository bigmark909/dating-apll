import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const navItems = [
  { path: '/', label: 'Feed', icon: '🏠' },
  { path: '/messages', label: 'Messages', icon: '💬' },
  { path: '/premium', label: 'Premium', icon: '⭐' },
]

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">⟐</span>
          <span className="brand-name">Radius</span>
        </Link>

        <div className="navbar-links">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <Link
            to={`/profile/${user.id || 'me'}`}
            className="nav-profile"
          >
            <div className="avatar avatar-sm">
              {(user.name || '?')[0].toUpperCase()}
            </div>
          </Link>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm logout-btn" title="Logout">
            Logout
          </button>
        </div>
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          background: var(--color-surface);
          border-bottom: 1px solid var(--color-border);
          backdrop-filter: blur(12px);
          background: rgba(255,255,255,0.92);
          height: 64px;
        }

        .navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 100%;
          gap: 16px;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 800;
          font-size: 1.3rem;
          color: var(--color-primary);
          flex-shrink: 0;
        }

        .brand-icon {
          font-size: 1.5rem;
        }

        .navbar-links {
          display: flex;
          gap: 4px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          transition: all var(--transition);
        }

        .nav-link:hover {
          background: var(--color-bg);
          color: var(--color-text);
        }

        .nav-link.active {
          background: var(--color-primary-light);
          color: var(--color-primary);
        }

        .nav-icon {
          font-size: 1.1rem;
        }

        .navbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .nav-profile {
          display: flex;
          align-items: center;
          cursor: pointer;
        }

        .nav-profile .avatar {
          transition: transform var(--transition);
        }

        .nav-profile:hover .avatar {
          transform: scale(1.05);
        }

        .logout-btn {
          color: var(--color-text-secondary);
        }

        @media (max-width: 640px) {
          .navbar {
            height: 56px;
          }

          .brand-name {
            display: none;
          }

          .nav-label {
            display: none;
          }

          .nav-link {
            padding: 8px 12px;
          }

          .nav-icon {
            font-size: 1.3rem;
          }

          .logout-btn span {
            display: none;
          }
        }
      `}</style>
    </nav>
  )
}