// Post Routes - Create, View, Like posts with orientation-based filtering
const express = require('express');
const { getDb } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Helper: determine which profiles are visible to the current user
function getVisibleFilter(user) {
  const { gender, orientation } = user;

  if (orientation === 'bisexual') {
    return { genders: ['male', 'female', 'non-binary'], orientations: ['bisexual'] };
  }
  if (gender === 'non-binary') {
    return { genders: ['male', 'female', 'non-binary'], orientations: ['bisexual'] };
  }
  if (orientation === 'straight') {
    if (gender === 'male') return { genders: ['female'], orientations: ['straight', 'bisexual'] };
    if (gender === 'female') return { genders: ['male'], orientations: ['straight', 'bisexual'] };
  }
  if (orientation === 'gay') {
    return { genders: ['male'], orientations: ['gay', 'bisexual'] };
  }
  if (orientation === 'lesbian') {
    return { genders: ['female'], orientations: ['lesbian', 'bisexual'] };
  }
  return { genders: ['male', 'female', 'non-binary'], orientations: ['straight', 'gay', 'lesbian', 'bisexual'] };
}

// GET /api/posts?mode=recent|nearby - Get the feed
router.get('/', authenticateToken, (req, res) => {
  const db = getDb();
  const mode = req.query.mode || 'recent';
  const filter = getVisibleFilter(req.user);

  const genderPH = filter.genders.map(() => '?').join(',');
  const orientPH = filter.orientations.map(() => '?').join(',');
  const params = [...filter.genders, ...filter.orientations];

  let sql;
  
  if (mode === 'nearby') {
    // Get nearby ZIPs including own
    const nearbyZips = db.prepare(
      'SELECT nearby_zip FROM zip_nearby WHERE zip = ?'
    ).all(req.user.zip_code);
    const zipCodes = nearbyZips.map(z => z.nearby_zip);
    zipCodes.push(req.user.zip_code);
    const zipPH = zipCodes.map(() => '?').join(',');

    sql = `
      SELECT p.*, u.name, u.age, u.gender, u.orientation, u.zip_code, u.avatar_url,
             (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
             (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE u.gender IN (${genderPH})
        AND u.orientation IN (${orientPH})
        AND u.zip_code IN (${zipPH})
        AND p.user_id != ?
      ORDER BY p.created_at DESC
      LIMIT 50
    `;
    params.unshift(req.user.id); // for is_liked check
    params.push(req.user.id); // exclude self posts for now (we'll show them separately)
  } else {
    // Recent mode - chronological, newest first
    sql = `
      SELECT p.*, u.name, u.age, u.gender, u.orientation, u.zip_code, u.avatar_url,
             (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
             (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE u.gender IN (${genderPH})
        AND u.orientation IN (${orientPH})
      ORDER BY p.created_at DESC
      LIMIT 50
    `;
    params.unshift(req.user.id);
  }

  const posts = db.prepare(sql).all(...params);
  res.json({ posts, mode });
});

// POST /api/posts - Create a new post
router.post('/', authenticateToken, (req, res) => {
  const { content } = req.body;
  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: 'Post content is required' });
  }
  if (content.length > 1000) {
    return res.status(400).json({ error: 'Post too long (max 1000 characters)' });
  }

  const db = getDb();
  const result = db.prepare('INSERT INTO posts (user_id, content) VALUES (?, ?)').run(req.user.id, content.trim());
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid);

  res.status(201).json({ post });
});

// POST /api/posts/:id/like - Like a post
router.post('/:id/like', authenticateToken, (req, res) => {
  const db = getDb();
  const postId = req.params.id;

  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  try {
    db.prepare('INSERT OR IGNORE INTO likes (user_id, post_id) VALUES (?, ?)').run(req.user.id, postId);
    const count = db.prepare('SELECT COUNT(*) as count FROM likes WHERE post_id = ?').get(postId);
    res.json({ liked: true, like_count: count.count });
  } catch (err) {
    res.status(400).json({ error: 'Could not like post' });
  }
});

// DELETE /api/posts/:id/like - Unlike a post
router.delete('/:id/like', authenticateToken, (req, res) => {
  const db = getDb();
  const postId = req.params.id;

  db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').run(req.user.id, postId);
  const count = db.prepare('SELECT COUNT(*) as count FROM likes WHERE post_id = ?').get(postId);
  res.json({ liked: false, like_count: count.count });
});

module.exports = router;