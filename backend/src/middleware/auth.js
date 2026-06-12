const jwt = require('jsonwebtoken');
const { getDb } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'radius-secret-key-dev';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, gender: user.gender, orientation: user.orientation, zip_code: user.zip_code },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    const db = getDb();
    const user = db.prepare('SELECT id, email, name, age, gender, orientation, zip_code, bio, avatar_url, is_premium FROM users WHERE id = ?').get(decoded.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    req.user = user;
    next();
  });
}

module.exports = { generateToken, authenticateToken };
