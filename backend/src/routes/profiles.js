// Profile Routes - View profiles with orientation-based filtering
const express = require('express');
const { getDb, haversineDistance } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

/**
 * Helper: Determine which genders a user should see based on their own
 * gender + orientation.
 *
 * Rules:
 *  - Straight men (gender=male, orientation=straight) → see women
 *  - Straight women (gender=female, orientation=straight) → see men
 *  - Gay men (gender=male, orientation=gay) → see gay men
 *  - Lesbian (gender=female, orientation=lesbian) → see lesbians
 *  - Bisexual → see other bisexuals (any gender)
 *  - Non-binary → treat like bisexual (any orientation that matches)
 */
function getVisibleGendersAndOrientations(user) {
  const { gender, orientation } = user;

  // Bisexual users see other bisexuals
  if (orientation === 'bisexual') {
    return { genders: ['male', 'female', 'non-binary'], orientations: ['bisexual'] };
  }

  // Non-binary: see people who would be interested in them or same orientation
  if (gender === 'non-binary') {
    return { genders: ['male', 'female', 'non-binary'], orientations: ['bisexual'] };
  }

  if (orientation === 'straight') {
    if (gender === 'male') {
      // Straight men see women
      return { genders: ['female'], orientations: ['straight', 'bisexual'] };
    } else if (gender === 'female') {
      // Straight women see men
      return { genders: ['male'], orientations: ['straight', 'bisexual'] };
    }
  }

  if (orientation === 'gay') {
    // Gay (male attracted to male) - see other gay men
    return { genders: ['male'], orientations: ['gay', 'bisexual'] };
  }

  if (orientation === 'lesbian') {
    // Lesbian (female attracted to female) - see other lesbians
    return { genders: ['female'], orientations: ['lesbian', 'bisexual'] };
  }

  // Default fallback - see everyone
  return { genders: ['male', 'female', 'non-binary'], orientations: ['straight', 'gay', 'lesbian', 'bisexual'] };
}

// GET /api/profiles - List all visible profiles (orientation-filtered)
router.get('/', authenticateToken, (req, res) => {
  const db = getDb();
  const filter = getVisibleGendersAndOrientations(req.user);
  
  const placeholders = [];
  const params = [];

  if (filter.genders.length > 0) {
    const gPlaceholders = filter.genders.map(() => '?').join(',');
    placeholders.push(`gender IN (${gPlaceholders})`);
    params.push(...filter.genders);
  }

  if (filter.orientations.length > 0) {
    const oPlaceholders = filter.orientations.map(() => '?').join(',');
    placeholders.push(`orientation IN (${oPlaceholders})`);
    params.push(...filter.orientations);
  }

  const whereClause = placeholders.length > 0 ? 'WHERE ' + placeholders.join(' AND ') : '';
  params.push(req.user.id); // exclude self

  const profiles = db.prepare(
    `SELECT id, email, name, age, gender, orientation, zip_code, bio, avatar_url, created_at
     FROM users
     ${whereClause} AND id != ?
     ORDER BY created_at DESC`
  ).all(...params);

  res.json({ profiles });
});

// GET /api/profiles/nearby - List nearby profiles (within ~5 miles)
router.get('/nearby', authenticateToken, (req, res) => {
  const db = getDb();
  const filter = getVisibleGendersAndOrientations(req.user);

  // Get user's ZIP coordinates
  const userZipInfo = db.prepare('SELECT lat, lng FROM zip_codes WHERE zip = ?').get(req.user.zip_code);
  if (!userZipInfo) {
    return res.status(400).json({ error: 'ZIP code not found in database' });
  }

  // Get nearby ZIPs (within 5 miles)
  const nearbyZips = db.prepare(
    'SELECT nearby_zip FROM zip_nearby WHERE zip = ?'
  ).all(req.user.zip_code);

  const nearbyZipCodes = nearbyZips.map(z => z.nearby_zip);
  nearbyZipCodes.push(req.user.zip_code); // Include user's own ZIP

  if (nearbyZipCodes.length === 0) {
    return res.json({ profiles: [] });
  }

  // Build filter query
  const placeholders = [];
  const params = [];

  if (filter.genders.length > 0) {
    const gPlaceholders = filter.genders.map(() => '?').join(',');
    placeholders.push(`gender IN (${gPlaceholders})`);
    params.push(...filter.genders);
  }

  if (filter.orientations.length > 0) {
    const oPlaceholders = filter.orientations.map(() => '?').join(',');
    placeholders.push(`orientation IN (${oPlaceholders})`);
    params.push(...filter.orientations);
  }

  const zipPlaceholders = nearbyZipCodes.map(() => '?').join(',');
  placeholders.push(`zip_code IN (${zipPlaceholders})`);
  params.push(...nearbyZipCodes);
  params.push(req.user.id); // exclude self

  const whereClause = placeholders.length > 0 ? 'WHERE ' + placeholders.join(' AND ') : '';

  const profiles = db.prepare(
    `SELECT id, email, name, age, gender, orientation, zip_code, bio, avatar_url, created_at
     FROM users
     ${whereClause} AND id != ?
     ORDER BY created_at DESC`
  ).all(...params);

  res.json({ profiles });
});

// GET /api/profiles/:id - Get a specific profile
router.get('/:id', authenticateToken, (req, res) => {
  const db = getDb();
  const { id } = req.params;

  const profile = db.prepare(
    `SELECT id, email, name, age, gender, orientation, zip_code, bio, avatar_url, created_at
     FROM users WHERE id = ?`
  ).get(id);

  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  // Record visit if viewer is premium
  if (req.user.is_premium && req.user.id !== profile.id) {
    db.prepare('INSERT INTO profile_visits (visitor_id, visited_id) VALUES (?, ?)').run(req.user.id, profile.id);
  }

  res.json({ profile });
});

// PUT /api/profiles/me - Update own profile
router.put('/me', authenticateToken, (req, res) => {
  const db = getDb();
  const { name, age, gender, orientation, zip_code, bio, avatar_url } = req.body;

  const updates = [];
  const params = [];

  if (name !== undefined) { updates.push('name = ?'); params.push(name); }
  if (age !== undefined) { 
    if (age < 18) return res.status(400).json({ error: 'Must be 18 or older' });
    updates.push('age = ?'); params.push(age); 
  }
  if (gender !== undefined) { updates.push('gender = ?'); params.push(gender); }
  if (orientation !== undefined) { updates.push('orientation = ?'); params.push(orientation); }
  if (zip_code !== undefined) {
    const zipExists = db.prepare('SELECT zip FROM zip_codes WHERE zip = ?').get(zip_code);
    if (!zipExists) return res.status(400).json({ error: 'ZIP code not supported' });
    updates.push('zip_code = ?'); params.push(zip_code);
  }
  if (bio !== undefined) { updates.push('bio = ?'); params.push(bio); }
  if (avatar_url !== undefined) { updates.push('avatar_url = ?'); params.push(avatar_url); }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  params.push(req.user.id);

  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const updated = db.prepare(
    'SELECT id, email, name, age, gender, orientation, zip_code, bio, avatar_url FROM users WHERE id = ?'
  ).get(req.user.id);

  res.json({ user: updated });
});

module.exports = router;