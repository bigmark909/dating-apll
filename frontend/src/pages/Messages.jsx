import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getConversations, getMessages, sendMessage } from '../api'

export default function Messages() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [chatLoading, setChatLoading] = useState(false)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const chatEnd = useRef(null)

  // Load conversations
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getConversations()
        setConversations(data.conversations || [])
      } catch (err) {
        console.error('Failed to load conversations:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Load messages for selected conversation
  useEffect(() => {
    if (!userId) return
    setChatLoading(true)
    const load = async () => {
      try {
        const data = await getMessages(userId)
        setMessages(data.messages || [])
      } catch (err) {
        console.error('Failed to load messages:', err)
      } finally {
        setChatLoading(false)
      }
    }
    load()
  }, [userId])

  // Auto-scroll to bottom
  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!text.trim() || !userId) return
    setSending(true)
    try {
      const data = await sendMessage(userId, text.trim())
      setMessages((prev) => [...prev, data.message || data])
      setText('')
    } catch (err) {
      console.error('Failed to send message:', err)
    } finally {
      setSending(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <div className="messages-page">
      {/* Sidebar */}
      <div className="conversations-sidebar">
        <div className="conversations-header">
          <h2>Messages</h2>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : conversations.length === 0 ? (
          <div className="empty-state">
            <p>No conversations yet</p>
          </div>
        ) : (
          <div className="conversations-list">
            {conversations.map((conv) => (
              <button
                key={conv.user_id}
                className={`conversation-item ${String(conv.user_id) === String(userId) ? 'active' : ''}`}
                onClick={() => navigate(`/messages/${conv.user_id}`)}
              >
                <div className="avatar avatar-sm">
                  {getInitials(conv.name)}
                </div>
                <div className="conv-info">
                  <span className="conv-name">{conv.name}</span>
                  {conv.last_message && (
                    <span className="conv-preview">{conv.last_message}</span>
                  )}
                </div>
                {conv.last_time && (
                  <span className="conv-time">{new Date(conv.last_time).toLocaleDateString()}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chat area */}
      <div className="chat-area">
        {!userId ? (
          <div className="chat-empty">
            <span className="chat-empty-icon">💬</span>
            <h3>Select a conversation</h3>
            <p>Choose someone from the left to start chatting</p>
          </div>
        ) : chatLoading ? (
          <div className="spinner" />
        ) : (
          <>
            <div className="chat-header">
              <h3>
                {conversations.find(c => String(c.user_id) === String(userId))?.name || 'Chat'}
              </h3>
            </div>

            <div className="chat-messages">
              {messages.length === 0 ? (
                <div className="empty-state">
                  <p>No messages yet. Say hello!</p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={msg.id || i}
                    className={`message ${String(msg.sender_id || msg.senderId) === String(user.id) ? 'message-sent' : 'message-received'}`}
                  >
                    <div className="message-bubble">
                      <p>{msg.content}</p>
                      <span className="message-time">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEnd} />
            </div>

            <form className="chat-input-bar" onSubmit={handleSend}>
              <input
                className="chat-input"
                type="text"
                placeholder="Type a message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                autoFocus
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={!text.trim() || sending}
              >
                {sending ? '...' : 'Send'}
              </button>
            </form>
          </>
        )}
      </div>

      <style>{`
        .messages-page {
          display: flex;
          height: calc(100vh - 64px);
          max-width: 960px;
          margin: 0 auto;
          background: var(--color-surface);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--color-border);
        }

        .conversations-sidebar {
          width: 320px;
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .conversations-header {
          padding: 20px;
          border-bottom: 1px solid var(--color-border);
        }

        .conversations-header h2 {
          font-size: 1.2rem;
          font-weight: 800;
        }

        .conversations-list {
          flex: 1;
          overflow-y: auto;
        }

        .conversation-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 14px 20px;
          border: none;
          background: transparent;
          cursor: pointer;
          text-align: left;
          transition: background var(--transition);
        }

        .conversation-item:hover {
          background: var(--color-bg);
        }

        .conversation-item.active {
          background: var(--color-primary-light);
        }

        .conv-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .conv-name {
          font-weight: 700;
          font-size: 0.9rem;
        }

        .conv-preview {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .conv-time {
          font-size: 0.75rem;
          color: var(--color-text-secondary);
          white-space: nowrap;
        }

        .chat-area {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .chat-empty {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--color-text-secondary);
        }

        .chat-empty-icon {
          font-size: 3rem;
          margin-bottom: 12px;
        }

        .chat-empty h3 {
          color: var(--color-text);
          margin-bottom: 4px;
        }

        .chat-header {
          padding: 16px 20px;
          border-bottom: 1px solid var(--color-border);
        }

        .chat-header h3 {
          font-size: 1rem;
          font-weight: 700;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .message {
          display: flex;
          max-width: 70%;
        }

        .message-sent {
          align-self: flex-end;
        }

        .message-received {
          align-self: flex-start;
        }

        .message-bubble {
          padding: 10px 16px;
          border-radius: var(--radius-lg);
          position: relative;
        }

        .message-sent .message-bubble {
          background: var(--color-primary);
          color: #fff;
          border-bottom-right-radius: 4px;
        }

        .message-received .message-bubble {
          background: var(--color-bg);
          color: var(--color-text);
          border-bottom-left-radius: 4px;
        }

        .message-time {
          font-size: 0.7rem;
          opacity: 0.7;
          display: block;
          margin-top: 4px;
        }

        .chat-input-bar {
          display: flex;
          gap: 8px;
          padding: 16px 20px;
          border-top: 1px solid var(--color-border);
        }

        .chat-input {
          flex: 1;
          padding: 10px 16px;
          border: 2px solid var(--color-border);
          border-radius: var(--radius-xl);
          font-size: 0.95rem;
          transition: border-color var(--transition);
        }

        .chat-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-primary-light);
        }

        @media (max-width: 768px) {
          .messages-page {
            height: calc(100vh - 56px);
            border-radius: 0;
            border: none;
          }

          .conversations-sidebar {
            width: ${userId ? '0' : '100%'};
            ${userId ? 'display: none;' : ''}
          }

          .chat-area {
            ${!userId ? 'display: none;' : ''}
          }
        }
      `}</style>
    </div>
  )
}