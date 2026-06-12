// Message Routes - Conversations and chat messages
const express = require('express');
const { getDb } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/messages/conversations - List all conversations for current user
router.get('/conversations', authenticateToken, (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  // Get unique conversation partners with latest message
  const conversations = db.prepare(`
    SELECT 
      u.id as user_id,
      u.name,
      u.age,
      u.avatar_url,
      u.zip_code,
      latest.content as last_message,
      latest.created_at as last_message_at,
      latest.is_read,
      (SELECT COUNT(*) FROM messages WHERE receiver_id = ? AND sender_id = u.id AND is_read = 0) as unread_count
    FROM (
      SELECT 
        CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END AS partner_id,
        MAX(created_at) as max_created
      FROM messages
      WHERE sender_id = ? OR receiver_id = ?
      GROUP BY partner_id
    ) conv
    JOIN users u ON u.id = conv.partner_id
    JOIN messages latest ON (
      (latest.sender_id = ? AND latest.receiver_id = conv.partner_id) OR
      (latest.sender_id = conv.partner_id AND latest.receiver_id = ?)
    ) AND latest.created_at = conv.max_created
    ORDER BY conv.max_created DESC
  `).all(userId, userId, userId, userId, userId, userId);

  res.json({ conversations });
});

// GET /api/messages/:userId - Get messages with a specific user
router.get('/:userId', authenticateToken, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const otherUserId = req.params.userId;

  // Mark messages as read
  db.prepare(
    'UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ?'
  ).run(otherUserId, userId);

  const messages = db.prepare(`
    SELECT m.*, u.name as sender_name, u.avatar_url as sender_avatar
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
    ORDER BY m.created_at ASC
  `).all(userId, otherUserId, otherUserId, userId);

  res.json({ messages });
});

// POST /api/messages/:userId - Send a message to a user
router.post('/:userId', authenticateToken, (req, res) => {
  const db = getDb();
  const senderId = req.user.id;
  const receiverId = req.params.userId;
  const { content } = req.body;

  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: 'Message content is required' });
  }
  if (content.length > 5000) {
    return res.status(400).json({ error: 'Message too long (max 5000 characters)' });
  }

  // Verify receiver exists
  const receiver = db.prepare('SELECT id FROM users WHERE id = ?').get(receiverId);
  if (!receiver) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (senderId === parseInt(receiverId)) {
    return res.status(400).json({ error: 'Cannot message yourself' });
  }

  const result = db.prepare(
    'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)'
  ).run(senderId, receiverId, content.trim());

  const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);

  res.status(201).json({ message });
});

// GET /api/messages/visits - Premium: Who visited my profile
router.get('/visits', authenticateToken, (req, res) => {
  const db = getDb();

  if (!req.user.is_premium) {
    return res.status(403).json({ error: 'Premium feature. Upgrade to see who visited you.' });
  }

  const visits = db.prepare(`
    SELECT pv.*, u.name, u.age, u.gender, u.avatar_url, u.zip_code
    FROM profile_visits pv
    JOIN users u ON u.id = pv.visitor_id
    WHERE pv.visited_id = ?
    ORDER BY pv.created_at DESC
    LIMIT 50
  `).all(req.user.id);

  res.json({ visits });
});

// GET /api/messages/likes - Premium: Who liked my profile/posts
router.get('/likes/me', authenticateToken, (req, res) => {
  const db = getDb();

  if (!req.user.is_premium) {
    return res.status(403).json({ error: 'Premium feature. Upgrade to see who liked you.' });
  }

  const likedBy = db.prepare(`
    SELECT DISTINCT u.id, u.name, u.age, u.gender, u.avatar_url, u.zip_code, l.created_at as liked_at
    FROM likes l
    JOIN posts p ON p.id = l.post_id
    JOIN users u ON u.id = l.user_id
    WHERE p.user_id = ?
    ORDER BY l.created_at DESC
    LIMIT 50
  `).all(req.user.id);

  res.json({ likedBy });
});

module.exports = router;