// Radius App - Main component with all pages
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './contexts/AuthContext';

/* ──────── LOGIN PAGE ──────── */
function LoginPage({ onSwitch }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>💞 Radius</h1>
        <p className="subtitle">Meet people in your radius</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Log In'}
          </button>
        </form>
        <div className="auth-link">
          Don't have an account? <a href="#" onClick={e => { e.preventDefault(); onSwitch(); }}>Sign up</a>
        </div>
      </div>
    </div>
  );
}

/* ──────── SIGNUP PAGE ──────── */
function SignupPage({ onSwitch }) {
  const { signup } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', name: '', age: '', gender: 'male', orientation: 'straight', zip_code: '10001', bio: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup({ ...form, age: parseInt(form.age) });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>💞 Radius</h1>
        <p className="subtitle">Create your account</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input type="number" min="18" max="120" value={form.age} onChange={e => update('age', e.target.value)} placeholder="18" required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => update('password', e.target.value)} placeholder="At least 6 characters" minLength="6" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={e => update('gender', e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
              </select>
            </div>
            <div className="form-group">
              <label>Orientation</label>
              <select value={form.orientation} onChange={e => update('orientation', e.target.value)}>
                <option value="straight">Straight</option>
                <option value="gay">Gay</option>
                <option value="lesbian">Lesbian</option>
                <option value="bisexual">Bisexual</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>ZIP Code</label>
            <select value={form.zip_code} onChange={e => update('zip_code', e.target.value)}>
              <option value="10001">10001 - New York, NY</option>
              <option value="10002">10002 - New York, NY</option>
              <option value="10003">10003 - New York, NY</option>
              <option value="10011">10011 - New York, NY</option>
              <option value="90001">90001 - Los Angeles, CA</option>
              <option value="90210">90210 - Beverly Hills, CA</option>
              <option value="60601">60601 - Chicago, IL</option>
              <option value="60602">60602 - Chicago, IL</option>
              <option value="94102">94102 - San Francisco, CA</option>
              <option value="94103">94103 - San Francisco, CA</option>
              <option value="77001">77001 - Houston, TX</option>
              <option value="77002">77002 - Houston, TX</option>
              <option value="98101">98101 - Seattle, WA</option>
              <option value="02101">02101 - Boston, MA</option>
              <option value="20001">20001 - Washington, DC</option>
              <option value="33101">33101 - Miami, FL</option>
              <option value="75201">75201 - Dallas, TX</option>
            </select>
          </div>
          <div className="form-group">
            <label>Bio (optional)</label>
            <textarea value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Tell people about yourself..." rows="3" maxLength="500" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <div className="auth-link">
          Already have an account? <a href="#" onClick={e => { e.preventDefault(); onSwitch(); }}>Log in</a>
        </div>
      </div>
    </div>
  );
}

/* ──────── SIDEBAR ──────── */
function Sidebar({ activePage, setActivePage }) {
  const { user, logout } = useAuth();

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
  const navItems = [
    { key: 'feed', icon: '📱', label: 'Feed' },
    { key: 'profiles', icon: '👥', label: 'Browse' },
    { key: 'messages', icon: '💬', label: 'Messages' },
    { key: 'profile', icon: '👤', label: 'My Profile' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">💞 Radius</div>
      <nav>
        {navItems.map(item => (
          <a key={item.key} href="#" className={activePage === item.key ? 'active' : ''}
             onClick={e => { e.preventDefault(); setActivePage(item.key); }}>
            <span className="icon">{item.icon}</span> {item.label}
          </a>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="avatar">{initials}</div>
        <div className="user-info">
          <div className="name">{user?.name}</div>
          <div className="loc">📍 {user?.zip_code}</div>
        </div>
        <button className="btn btn-sm btn-secondary" onClick={logout}>Logout</button>
      </div>
    </div>
  );
}

/* ──────── FEED PAGE ──────── */
function FeedPage({ api }) {
  const [posts, setPosts] = useState([]);
  const [mode, setMode] = useState('recent');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const fetchPosts = async (m) => {
    setLoading(true);
    try {
      const res = await api.get(`/posts?mode=${m}`);
      setPosts(res.posts || []);
      setMode(m);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(mode); }, []);

  const createPost = async () => {
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await api.post('/posts', { content: content.trim() });
      if (res.post) {
        setPosts(p => [{ ...res.post, name: api.user?.name, age: api.user?.age, gender: api.user?.gender, orientation: api.user?.orientation, zip_code: api.user?.zip_code, like_count: 0, is_liked: 0 }, ...p]);
        setContent('');
      }
    } catch (err) {
      console.error('Failed to create post:', err);
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await api.del(`/posts/${postId}/like`);
      } else {
        await api.post(`/posts/${postId}/like`, {});
      }
      setPosts(p => p.map(post =>
        post.id === postId
          ? { ...post, is_liked: isLiked ? 0 : 1, like_count: isLiked ? post.like_count - 1 : post.like_count + 1 }
          : post
      ));
    } catch (err) {
      console.error('Failed to toggle like:', err);
    }
  };

  return (
    <div>
      <div className="feed-header">
        <h2>Feed</h2>
        <div className="feed-tabs">
          <button className={`feed-tab ${mode === 'recent' ? 'active' : ''}`} onClick={() => fetchPosts('recent')}>
            🔥 Recent
          </button>
          <button className={`feed-tab ${mode === 'nearby' ? 'active' : ''}`} onClick={() => fetchPosts('nearby')}>
            📍 Nearby
          </button>
        </div>
      </div>

      <div className="post-composer">
        <textarea
          placeholder="What's on your mind? Share something with people nearby..."
          value={content}
          onChange={e => setContent(e.target.value)}
          maxLength="1000"
        />
        <div className="composer-actions">
          <button className="btn btn-primary btn-sm" onClick={createPost} disabled={posting || !content.trim()}>
            {posting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📭</div>
          <h3>No posts yet</h3>
          <p>Be the first to post in your area!</p>
        </div>
      ) : (
        posts.map(post => (
          <div key={post.id} className="post-card">
            <div className="post-header">
              <div className="post-avatar">
                {post.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
              </div>
              <div>
                <div className="post-author">{post.name}, {post.age}</div>
                <div className="post-meta">
                  <span>{post.orientation === 'straight' ? '💕' : post.orientation === 'gay' ? '🌈' : post.orientation === 'lesbian' ? '🌈' : '💜'}</span>
                  <span>📍 {post.zip_code}</span>
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="post-content">{post.content}</div>
            <div className="post-actions">
              <button className={`post-action ${post.is_liked ? 'liked' : ''}`} onClick={() => toggleLike(post.id, post.is_liked)}>
                {post.is_liked ? '❤️' : '🤍'} {post.like_count || 0}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/* ──────── BROWSE PROFILES ──────── */
function BrowseProfiles({ api }) {
  const [profiles, setProfiles] = useState([]);
  const [mode, setMode] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchProfiles = async (m) => {
    setLoading(true);
    setMode(m);
    try {
      const endpoint = m === 'nearby' ? '/profiles/nearby' : '/profiles';
      const res = await api.get(endpoint);
      setProfiles(res.profiles || []);
    } catch (err) {
      console.error('Failed to fetch profiles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfiles('all'); }, []);

  const startChat = async (profileId) => {
    window.location.hash = '#messages';
  };

  return (
    <div>
      <div className="feed-header">
        <h2>Browse People</h2>
        <div className="feed-tabs">
          <button className={`feed-tab ${mode === 'all' ? 'active' : ''}`} onClick={() => fetchProfiles('all')}>
            👀 All
          </button>
          <button className={`feed-tab ${mode === 'nearby' ? 'active' : ''}`} onClick={() => fetchProfiles('nearby')}>
            📍 Nearby
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Finding people nearby...</div>
      ) : profiles.length === 0 ? (
        <div className="empty-state">
          <div className="icon">👀</div>
          <h3>No one to show yet</h3>
          <p>People will appear here based on your orientation preferences</p>
        </div>
      ) : (
        <div className="profile-grid">
          {profiles.map(p => (
            <div key={p.id} className="profile-card">
              <div className="avatar-lg">
                {p.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
              </div>
              <div className="name">{p.name}, {p.age}</div>
              <div className="detail">{p.orientation === 'straight' ? '💕 Straight' : p.orientation === 'gay' ? '🌈 Gay' : p.orientation === 'lesbian' ? '🌈 Lesbian' : '💜 Bisexual'}</div>
              <div className="detail">📍 {p.zip_code}</div>
              {p.bio && <div className="bio">"{p.bio}"</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ──────── MESSAGES PAGE ──────── */
function MessagesPage({ api }) {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.conversations || []);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await api.get(`/messages/${userId}`);
      setMessages(res.messages || []);
      setSelectedUser(userId);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  useEffect(() => { fetchConversations(); }, []);

  const sendMessage = async () => {
    if (!newMsg.trim() || !selectedUser) return;
    try {
      const res = await api.post(`/messages/${selectedUser}`, { content: newMsg.trim() });
      if (res.message) {
        setMessages(m => [...m, { ...res.message, sender_name: api.user?.name }]);
        setNewMsg('');
        fetchConversations();
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const chatPartner = conversations.find(c => c.user_id === selectedUser);

  return (
    <div>
      <div className="feed-header">
        <h2>Messages</h2>
      </div>
      {loading ? (
        <div className="loading">Loading conversations...</div>
      ) : conversations.length === 0 && !selectedUser ? (
        <div className="empty-state">
          <div className="icon">💬</div>
          <h3>No conversations yet</h3>
          <p>Browse profiles and send a message to start chatting!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ width: selectedUser ? '300px' : '100%' }}>
            <div className="conversations-list">
              {conversations.map(c => (
                <div key={c.user_id}
                     className={`conversation-item ${selectedUser === c.user_id ? 'active' : ''}`}
                     onClick={() => fetchMessages(c.user_id)}>
                  <div className="avatar">
                    {c.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
                  </div>
                  <div className="info">
                    <div className="name">{c.name}</div>
                    <div className="preview">{c.last_message?.slice(0, 40)}</div>
                  </div>
                  {c.unread_count > 0 && <div className="unread-badge">{c.unread_count}</div>}
                </div>
              ))}
            </div>
          </div>
          {selectedUser && (
            <div style={{ flex: 1 }}>
              <div className="chat-view">
                <div style={{ padding: '8px 0', fontWeight: 600, borderBottom: '1px solid var(--border)', marginBottom: '8px' }}>
                  💬 Chat with {chatPartner?.name || `User #${selectedUser}`}
                </div>
                <div className="chat-messages">
                  {messages.length === 0 ? (
                    <div className="empty-state" style={{ padding: '30px' }}>
                      <p>Send a message to start the conversation!</p>
                    </div>
                  ) : (
                    messages.map(m => (
                      <div key={m.id} className={`message ${m.sender_id === api.user?.id ? 'sent' : 'received'}`}>
                        <div>
                          <div className="bubble">{m.content}</div>
                          <div className="time">{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="chat-input">
                  <input type="text" placeholder="Type a message..." value={newMsg}
                         onChange={e => setNewMsg(e.target.value)}
                         onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }} />
                  <button className="btn btn-primary" onClick={sendMessage} style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0 }}>
                    ➤
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ──────── PROFILE PAGE ──────── */
function ProfilePage({ api }) {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, age: user.age, gender: user.gender, orientation: user.orientation, zip_code: user.zip_code, bio: user.bio || '' });
    }
  }, [user]);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const saveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ ...form, age: parseInt(form.age) });
      setEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div>
      <div className="feed-header">
        <h2>My Profile</h2>
        {!editing && <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>}
      </div>
      {user && (
        <div className="post-card">
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div className="avatar-lg" style={{ width: '96px', height: '96px', fontSize: '36px', margin: '0 auto' }}>{initials}</div>
          </div>
          {editing ? (
            <div>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" value={form.name} onChange={e => update('name', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" min="18" value={form.age} onChange={e => update('age', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => update('gender', e.target.value)}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non-binary">Non-binary</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Orientation</label>
                  <select value={form.orientation} onChange={e => update('orientation', e.target.value)}>
                    <option value="straight">Straight</option>
                    <option value="gay">Gay</option>
                    <option value="lesbian">Lesbian</option>
                    <option value="bisexual">Bisexual</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>ZIP Code</label>
                <select value={form.zip_code} onChange={e => update('zip_code', e.target.value)}>
                  <option value="10001">10001 - New York, NY</option>
                  <option value="90210">90210 - Beverly Hills, CA</option>
                  <option value="60601">60601 - Chicago, IL</option>
                  <option value="94102">94102 - San Francisco, CA</option>
                  <option value="77001">77001 - Houston, TX</option>
                  <option value="98101">98101 - Seattle, WA</option>
                </select>
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea value={form.bio} onChange={e => update('bio', e.target.value)} rows="3" maxLength="500" />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={saveProfile} disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '22px', marginBottom: '4px' }}>{user.name}, {user.age}</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>
                {user.orientation === 'straight' ? '💕 Straight' : user.orientation === 'gay' ? '🌈 Gay' : user.orientation === 'lesbian' ? '🌈 Lesbian' : '💜 Bisexual'}
                {' • '}
                {user.gender === 'male' ? '♂️ Male' : user.gender === 'female' ? '♀️ Female' : '⚧️ Non-binary'}
              </p>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>📍 {user.zip_code}</p>
              {user.bio && <p style={{ fontSize: '15px', lineHeight: '1.6' }}>"{user.bio}"</p>}
              {!user.bio && <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No bio yet</p>}
              {user.is_premium ? (
                <p style={{ marginTop: '16px', color: 'var(--secondary)', fontWeight: 600 }}>⭐ Premium Member</p>
              ) : (
                <p style={{ marginTop: '16px', color: 'var(--text-secondary)', fontSize: '13px' }}>
                  ⭐ Upgrade to Premium to see who visited you and get extended radius!
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ──────── MAIN APP ──────── */
export default function App() {
  const { user, loading, token, API_BASE } = useAuth();
  const [activePage, setActivePage] = useState('feed');
  const [authPage, setAuthPage] = useState('login');

  // API helper
  const api = {
    user,
    get: async (path) => {
      const res = await fetch(`${API_BASE}${path}`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!res.ok) throw new Error('Request failed');
      return res.json();
    },
    post: async (path, body) => {
      const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Request failed');
      return res.json();
    },
    del: async (path) => {
      const res = await fetch(`${API_BASE}${path}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Request failed');
      return res.json();
    },
  };

  if (loading) {
    return <div className="auth-page" style={{ fontSize: '18px' }}>Loading...</div>;
  }

  if (!user) {
    return authPage === 'login'
      ? <LoginPage onSwitch={() => setAuthPage('signup')} />
      : <SignupPage onSwitch={() => setAuthPage('login')} />;
  }

  const pages = {
    feed: <FeedPage api={api} />,
    profiles: <BrowseProfiles api={api} />,
    messages: <MessagesPage api={api} />,
    profile: <ProfilePage api={api} />,
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="main-content">
        {pages[activePage] || pages.feed}
      </main>
    </div>
  );
}