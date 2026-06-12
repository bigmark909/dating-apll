import React, { useState, useEffect, useCallback } from 'react'
import PostCard from '../components/PostCard'
import { getPosts, createPost } from '../api'

export default function Feed() {
  const [mode, setMode] = useState('recent')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [newPost, setNewPost] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getPosts(mode)
      setPosts(data.posts || [])
    } catch (err) {
      console.error('Failed to fetch posts:', err)
    } finally {
      setLoading(false)
    }
  }, [mode])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const handleCreatePost = async (e) => {
    e.preventDefault()
    if (!newPost.trim()) return
    setSubmitting(true)
    try {
      const data = await createPost(newPost.trim())
      setNewPost('')
      if (data.post) {
        setPosts((prev) => [data.post, ...prev])
      } else {
        fetchPosts()
      }
    } catch (err) {
      console.error('Failed to create post:', err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      {/* Create Post */}
      <form className="create-post card" onSubmit={handleCreatePost}>
        <textarea
          className="form-textarea create-post-input"
          placeholder="What's on your mind?"
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          rows={2}
          maxLength={500}
        />
        <div className="create-post-footer">
          <span className="char-count">{newPost.length}/500</span>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={!newPost.trim() || submitting}
          >
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${mode === 'recent' ? 'active' : ''}`}
          onClick={() => setMode('recent')}
        >
          Recent
        </button>
        <button
          className={`tab ${mode === 'nearby' ? 'active' : ''}`}
          onClick={() => setMode('nearby')}
        >
          Nearby
        </button>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="spinner" />
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <h3>No posts yet</h3>
          <p>{mode === 'nearby' ? 'No one nearby has posted yet. Be the first!' : 'No recent posts. Share something!'}</p>
        </div>
      ) : (
        <div className="posts-list">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
          ))}
        </div>
      )}

      <style>{`
        .create-post {
          margin-bottom: 20px;
        }

        .create-post-input {
          border: none;
          padding: 0;
          font-size: 1rem;
          resize: none;
          min-height: 56px;
        }

        .create-post-input:focus {
          box-shadow: none;
          border-color: transparent;
        }

        .create-post-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid var(--color-border);
        }

        .char-count {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
        }

        .posts-list {
          display: flex;
          flex-direction: column;
        }
      `}</style>
    </div>
  )
}