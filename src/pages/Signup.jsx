import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../api'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: '',
    orientation: '',
    zip: '',
    bio: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name || !form.email || !form.password || !form.age || !form.gender || !form.orientation || !form.zip) {
      setError('Please fill in all required fields.')
      return
    }

    setLoading(true)
    try {
      const data = await signup({
        name: form.name,
        email: form.email,
        password: form.password,
        age: parseInt(form.age),
        gender: form.gender,
        orientation: form.orientation,
        zip: form.zip,
        bio: form.bio,
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <span className="auth-logo">⟐</span>
          <h1>Join Radius</h1>
          <p>Meet people who live nearby</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name *</label>
              <input id="name" className="form-input" type="text" placeholder="Your name" value={form.name} onChange={update('name')} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="age">Age *</label>
              <input id="age" className="form-input" type="number" min="18" max="120" placeholder="25" value={form.age} onChange={update('age')} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email *</label>
            <input id="email" className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={update('email')} required />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password *</label>
            <input id="password" className="form-input" type="password" placeholder="At least 6 characters" value={form.password} onChange={update('password')} required minLength={6} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="gender">Gender *</label>
              <select id="gender" className="form-select" value={form.gender} onChange={update('gender')} required>
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="orientation">Interested In *</label>
              <select id="orientation" className="form-select" value={form.orientation} onChange={update('orientation')} required>
                <option value="">Select...</option>
                <option value="straight">Straight</option>
                <option value="gay">Gay</option>
                <option value="lesbian">Lesbian</option>
                <option value="bisexual">Bisexual</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="zip">ZIP Code *</label>
            <input id="zip" className="form-input" type="text" placeholder="10001" value={form.zip} onChange={update('zip')} required pattern="[0-9]{5}" maxLength={5} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bio">Bio</label>
            <textarea id="bio" className="form-textarea" placeholder="Tell people about yourself..." value={form.bio} onChange={update('bio')} rows={3} />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>

      <style>{`
        .auth-card-wide {
          max-width: 520px;
        }

        .form-row {
          display: flex;
          gap: 12px;
        }

        .form-row .form-group {
          flex: 1;
        }

        @media (max-width: 480px) {
          .form-row {
            flex-direction: column;
            gap: 0;
          }
        }
      `}</style>
    </div>
  )
}