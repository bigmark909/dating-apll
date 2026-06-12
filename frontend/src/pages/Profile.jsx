import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProfile, getMyProfile, updateProfile } from '../api'

export default function Profile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const isMe = !id || id === 'me' || String(user.id) === String(id)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        let data
        if (isMe) {
          data = await getMyProfile()
        } else {
          data = await getProfile(id)
        }
        setProfile(data.user || data.profile || data)
      } catch (err) {
        console.error('Failed to load profile:', err)
        if (!isMe) navigate('/')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, isMe, navigate])

  const startEdit = () => {
    setForm({
      name: profile.name || '',
      age: profile.age || '',
      gender: profile.gender || '',
      orientation: profile.orientation || '',
      zip: profile.zip || '',
      bio: profile.bio || '',
    })
    setEditing(true)
  }

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      const data = await updateProfile({
        ...form,
        age: parseInt(form.age),
      })
      setProfile(data.user || data.profile || data)
      const stored = JSON.parse(localStorage.getItem('user') || '{}')
      if (data.user) {
        localStorage.setItem('user', JSON.stringify({ ...stored, ...data.user }))
      }
      setSuccess('Profile updated!')
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const initials = profile?.name
    ? profile.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'
  const avatarColors = ['#e8786a', '#d45a4a', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']
  const avatarColor = avatarColors[(profile?.name?.length || 0) % avatarColors.length]

  if (loading) return <div className="container"><div className="spinner" /></div>

  if (!profile) return <div className="container"><div className="empty-state"><h3>User not found</h3></div></div>

  return (
    <div className="container">
      <div className="profile-card card">
        <div className="profile-header">
          <div className="avatar avatar-lg" style={{ background: avatarColor }}>
            {initials}
          </div>
          {!editing && (
            <div className="profile-info">
              <h2>{profile.name}{profile.age ? `, ${profile.age}` : ''}</h2>
              <p className="profile-detail">
                <span className="detail-label">Gender:</span> {profile.gender}
              </p>
              <p className="profile-detail">
                <span className="detail-label">Interested in:</span> {profile.orientation}
              </p>
              {profile.zip && (
                <p className="profile-detail">
                  <span className="detail-label">📍</span> {profile.zip}
                </p>
              )}
              {profile.city && (
                <p className="profile-detail">
                  <span className="detail-label">🏙️</span> {profile.city}{profile.state ? `, ${profile.state}` : ''}
                </p>
              )}
            </div>
          )}
        </div>

        {!editing && profile.bio && (
          <div className="profile-bio">
            <h3>About</h3>
            <p>{profile.bio}</p>
          </div>
        )}

        {editing && isMe && (
          <form className="profile-edit" onSubmit={handleSave}>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" value={form.name} onChange={update('name')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" min="18" value={form.age} onChange={update('age')} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender} onChange={update('gender')}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-binary</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Interested In</label>
                <select className="form-select" value={form.orientation} onChange={update('orientation')}>
                  <option value="straight">Straight</option>
                  <option value="gay">Gay</option>
                  <option value="lesbian">Lesbian</option>
                  <option value="bisexual">Bisexual</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">ZIP Code</label>
              <input className="form-input" value={form.zip} onChange={update('zip')} />
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-textarea" rows={3} value={form.bio} onChange={update('bio')} />
            </div>

            <div className="edit-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {!editing && isMe && (
          <button className="btn btn-outline btn-block" onClick={startEdit}>
            Edit Profile
          </button>
        )}

        {!editing && !isMe && (
          <Link to={`/messages/${profile.id || id}`} className="btn btn-primary btn-block">
            Send Message
          </Link>
        )}
      </div>

      <style>{`
        .profile-card {
          max-width: 520px;
          margin: 0 auto;
        }

        .profile-header {
          display: flex;
          gap: 20px;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .profile-info h2 {
          font-size: 1.4rem;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .profile-detail {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          margin-bottom: 4px;
        }

        .detail-label {
          font-weight: 600;
          color: var(--color-text);
          margin-right: 4px;
        }

        .profile-bio {
          margin-bottom: 20px;
          padding: 16px;
          background: var(--color-bg);
          border-radius: var(--radius-md);
        }

        .profile-bio h3 {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .profile-bio p {
          line-height: 1.6;
          color: var(--color-text-secondary);
          font-size: 0.95rem;
        }

        .profile-edit {
          margin-bottom: 20px;
        }

        .edit-actions {
          display: flex;
          gap: 12px;
        }

        @media (max-width: 480px) {
          .profile-header {
            flex-direction: column;
            align-items: center;
            text-align: center;
          }
        }
      `}</style>
    </div>
  )
}