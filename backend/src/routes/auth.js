// Auth Routes - Sign Up, Login, and Profile
const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db');
const { generateToken, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { email, password, name, age, gender, orientation, zip_code, bio } = req.body;

  if (!email || !password || !name || !age || !gender || !orientation || !zip_code) {
    return res.status(400).json({ error: 'All fields except bio are required' });
  }

  if (age < 18) return res.status(400).json({ error: 'Must be 18 or older' });

  const validGenders = ['male', 'female', 'non-binary'];
  const validOrientations = ['straight', 'gay', 'lesbian', 'bisexual'];
  if (!validGenders.includes(gender)) return res.status(400).json({ error: 'Invalid gender' });
  if (!validOrientations.includes(orientation)) return res.status(400).json({ error: 'Invalid orientation' });

  const db = getDb();

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const zipExists = db.prepare('SELECT zip FROM zip_codes WHERE zip = ?').get(zip_code);
  if (!zipExists) return res.status(400).json({ error: 'ZIP code not supported yet' });

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (email, password_hash, name, age, gender, orientation, zip_code, bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(email, passwordHash, name, age, gender, orientation, zip_code, bio || '');

  const user = db.prepare('SELECT id, email, name, age, gender, orientation, zip_code, bio, avatar_url FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = generateToken(user);

  res.status(201).json({ user, token });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken(user);
  const { password_hash, ...safeUser } = user;
  res.json({ user: safeUser, token });
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;