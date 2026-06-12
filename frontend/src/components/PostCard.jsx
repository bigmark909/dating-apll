import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { likePost, unlikePost } from '../api'

export default function PostCard({ post, onUpdate }) {
  const [liked, setLiked] = useState(post.is_liked || false)
  const [likeCount, setLikeCount] = useState(post.likes_count || 0)
  const [animating, setAnimating] = useState(false)

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLike = async () => {
    if (animating) return
    setAnimating(true)

    try {
      if (liked) {
        await unlikePost(post.id)
        setLiked(false)
        setLikeCount((c) => Math.max(0, c - 1))
      } else {
        await likePost(post.id)
        setLiked(true)
        setLikeCount((c) => c + 1)
      }
    } catch (err) {
      // silently fail
    } finally {
      setAnimating(false)
    }
  }

  const timeAgo = (dateStr) => {
    const now = new Date()
    const date = new Date(dateStr)
    const diff = Math.floor((now - date) / 1000)

    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
    return date.toLocaleDateString()
  }

  const authorName = post.author?.name || post.author_name || 'Unknown'
  const authorAge = post.author?.age || post.author_age || ''
  const authorId = post.author?.id || post.author_id
  const initials = authorName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  const avatarColors = ['#e8786a', '#d45a4a', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']
  const avatarColor = avatarColors[authorName.length % avatarColors.length]

  return (
    <div className="post-card card">
      <div className="post-header">
        <Link to={`/profile/${authorId}`} className="post-author">
          <div className="avatar" style={{ background: avatarColor }}>
            {initials}
          </div>
          <div className="post-author-info">
            <span className="post-author-name">
              {authorName}{authorAge ? `, ${authorAge}` : ''}
            </span>
            {post.author?.zip && (
              <span className="post-author-location">
                📍 {post.author.zip}
              </span>
            )}
          </div>
        </Link>
        <span className="post-time">{timeAgo(post.created_at)}</span>
      </div>

      <div className="post-body">
        <p>{post.content}</p>
      </div>

      <div className="post-actions">
        <button
          className={`btn-like ${liked ? 'liked' : ''}`}
          onClick={handleLike}
          disabled={animating}
        >
          <span className="like-icon">{liked ? '❤️' : '🤍'}</span>
          <span className="like-count">{likeCount}</span>
        </button>
      </div>

      <style>{`
        .post-card {
          margin-bottom: 16px;
          padding: 20px;
        }

        .post-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .post-author {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: inherit;
        }

        .post-author:hover .post-author-name {
          color: var(--color-primary);
        }

        .post-author-info {
          display: flex;
          flex-direction: column;
        }

        .post-author-name {
          font-weight: 700;
          font-size: 0.95rem;
          transition: color var(--transition);
        }

        .post-author-location {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
        }

        .post-time {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          white-space: nowrap;
        }

        .post-body {
          font-size: 1rem;
          line-height: 1.6;
          margin-bottom: 12px;
          color: var(--color-text);
        }

        .post-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-like {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: var(--radius-xl);
          background: var(--color-bg);
          border: none;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all var(--transition);
        }

        .btn-like:hover {
          background: var(--color-primary-light);
        }

        .btn-like.liked {
          background: #fce4e0;
        }

        .like-icon {
          font-size: 1.1rem;
        }

        .like-count {
          font-weight: 600;
          color: var(--color-text-secondary);
        }

        .btn-like.liked .like-count {
          color: var(--color-primary);
        }
      `}</style>
    </div>
  )
}