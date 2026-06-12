import React, { useState, useEffect } from 'react'
import { getVisits, getWhoLikedMe } from '../api'

export default function Premium() {
  const [visits, setVisits] = useState([])
  const [likes, setLikes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [visitsData, likesData] = await Promise.allSettled([
          getVisits(),
          getWhoLikedMe(),
        ])
        if (visitsData.status === 'fulfilled') setVisits(visitsData.value.visits || [])
        if (likesData.status === 'fulfilled') setLikes(likesData.value.likes || [])
      } catch (err) {
        // silently fail - premium features locked
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const features = [
    {
      icon: '👁️',
      title: 'See Who Visited You',
      desc: 'Find out who has been checking out your profile.',
      data: visits,
    },
    {
      icon: '❤️',
      title: 'See Who Liked You',
      desc: 'See everyone who has liked your posts before matching.',
      data: likes,
    },
    {
      icon: '📍',
      title: 'Extended Radius',
      desc: 'Expand your search beyond your immediate neighborhood.',
    },
    {
      icon: '⭐',
      title: 'Boosted Profile',
      desc: 'Get more visibility and appear at the top of feeds.',
    },
  ]

  // Check if user is premium (dummy check for now)
  const isPremium = false

  return (
    <div className="container">
      <div className="premium-hero">
        <span className="premium-star">⭐</span>
        <h1>Go Premium</h1>
        <p>Unlock the full Radius experience</p>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : (
        <div className="premium-features">
          {features.map((feature, i) => (
            <div key={i} className="premium-feature card">
              <div className="feature-icon">{feature.icon}</div>
              <div className="feature-info">
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
              {feature.data && feature.data.length > 0 && (
                <div className="feature-preview">
                  {feature.data.slice(0, 3).map((item, j) => (
                    <div key={j} className="feature-preview-item">
                      <div className="avatar avatar-sm">
                        {(item.name || '?')[0]}
                      </div>
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="premium-cta card">
        <h2>Upgrade to Premium</h2>
        <p className="premium-price">$9.99 <span>/ month</span></p>
        <ul className="premium-benefits">
          <li>✅ See who visited your profile</li>
          <li>✅ See who liked you</li>
          <li>✅ Extended radius controls</li>
          <li>✅ Boosted profile visibility</li>
        </ul>
        <button className="btn btn-primary btn-block btn-lg" disabled>
          {isPremium ? 'Already Premium' : 'Coming Soon'}
        </button>
        <p className="premium-note">Payment integration coming soon</p>
      </div>

      <style>{`
        .premium-hero {
          text-align: center;
          padding: 32px 16px 24px;
        }

        .premium-star {
          font-size: 3rem;
          display: block;
          margin-bottom: 8px;
        }

        .premium-hero h1 {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 4px;
        }

        .premium-hero p {
          color: var(--color-text-secondary);
        }

        .premium-features {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .premium-feature {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .feature-icon {
          font-size: 2rem;
          flex-shrink: 0;
        }

        .feature-info {
          flex: 1;
        }

        .feature-info h3 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .feature-info p {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
        }

        .feature-preview {
          display: flex;
          gap: 8px;
          margin-top: 8px;
          flex-wrap: wrap;
        }

        .feature-preview-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
        }

        .premium-cta {
          text-align: center;
          max-width: 420px;
          margin: 0 auto 32px;
        }

        .premium-cta h2 {
          font-size: 1.4rem;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .premium-price {
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--color-primary);
          margin-bottom: 16px;
        }

        .premium-price span {
          font-size: 1rem;
          font-weight: 400;
          color: var(--color-text-secondary);
        }

        .premium-benefits {
          list-style: none;
          text-align: left;
          margin-bottom: 20px;
        }

        .premium-benefits li {
          padding: 6px 0;
          font-size: 0.95rem;
        }

        .btn-lg {
          padding: 16px 32px;
          font-size: 1.05rem;
        }

        .premium-note {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          margin-top: 8px;
        }
      `}</style>
    </div>
  )
}