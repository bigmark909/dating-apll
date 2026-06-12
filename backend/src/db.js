// Database initialization for Radius
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'radius.db');
let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initializeDatabase() {
  const db = getDb();

  // Load schema from file
  const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);

  // Seed ZIP code data if empty
  const zipCount = db.prepare('SELECT COUNT(*) as count FROM zip_codes').get();
  if (zipCount.count === 0) {
    seedZipData(db);
  }

  console.log('Database initialized successfully');
  return db;
}

function seedZipData(db) {
  // Sample ZIP codes with approximate coordinates - major metro areas
  const zips = [
    // New York City (10001-10014 area)
    { zip: '10001', lat: 40.7484, lng: -73.9967, city: 'New York', state: 'NY' },
    { zip: '10002', lat: 40.7158, lng: -73.9864, city: 'New York', state: 'NY' },
    { zip: '10003', lat: 40.7312, lng: -73.9890, city: 'New York', state: 'NY' },
    { zip: '10004', lat: 40.7039, lng: -74.0121, city: 'New York', state: 'NY' },
    { zip: '10005', lat: 40.7060, lng: -74.0078, city: 'New York', state: 'NY' },
    { zip: '10006', lat: 40.7090, lng: -74.0092, city: 'New York', state: 'NY' },
    { zip: '10007', lat: 40.7139, lng: -74.0070, city: 'New York', state: 'NY' },
    { zip: '10009', lat: 40.7282, lng: -73.9802, city: 'New York', state: 'NY' },
    { zip: '10010', lat: 40.7412, lng: -73.9823, city: 'New York', state: 'NY' },
    { zip: '10011', lat: 40.7404, lng: -74.0037, city: 'New York', state: 'NY' },
    { zip: '10012', lat: 40.7255, lng: -73.9985, city: 'New York', state: 'NY' },
    { zip: '10013', lat: 40.7188, lng: -74.0063, city: 'New York', state: 'NY' },
    { zip: '10014', lat: 40.7342, lng: -74.0064, city: 'New York', state: 'NY' },
    // Los Angeles / Beverly Hills area
    { zip: '90001', lat: 33.9425, lng: -118.2551, city: 'Los Angeles', state: 'CA' },
    { zip: '90002', lat: 33.9467, lng: -118.2510, city: 'Los Angeles', state: 'CA' },
    { zip: '90003', lat: 33.9648, lng: -118.2728, city: 'Los Angeles', state: 'CA' },
    { zip: '90004', lat: 34.0754, lng: -118.3092, city: 'Los Angeles', state: 'CA' },
    { zip: '90210', lat: 34.0901, lng: -118.4065, city: 'Beverly Hills', state: 'CA' },
    { zip: '90211', lat: 34.0655, lng: -118.3829, city: 'Beverly Hills', state: 'CA' },
    { zip: '90212', lat: 34.0611, lng: -118.3985, city: 'Beverly Hills', state: 'CA' },
    // Chicago area
    { zip: '60601', lat: 41.8859, lng: -87.6222, city: 'Chicago', state: 'IL' },
    { zip: '60602', lat: 41.8827, lng: -87.6247, city: 'Chicago', state: 'IL' },
    { zip: '60603', lat: 41.8804, lng: -87.6251, city: 'Chicago', state: 'IL' },
    { zip: '60604', lat: 41.8770, lng: -87.6279, city: 'Chicago', state: 'IL' },
    { zip: '60605', lat: 41.8705, lng: -87.6257, city: 'Chicago', state: 'IL' },
    { zip: '60606', lat: 41.8816, lng: -87.6325, city: 'Chicago', state: 'IL' },
    { zip: '60607', lat: 41.8778, lng: -87.6506, city: 'Chicago', state: 'IL' },
    { zip: '60608', lat: 41.8498, lng: -87.6650, city: 'Chicago', state: 'IL' },
    // San Francisco area
    { zip: '94102', lat: 37.7787, lng: -122.4194, city: 'San Francisco', state: 'CA' },
    { zip: '94103', lat: 37.7726, lng: -122.4080, city: 'San Francisco', state: 'CA' },
    { zip: '94104', lat: 37.7920, lng: -122.4020, city: 'San Francisco', state: 'CA' },
    { zip: '94105', lat: 37.7880, lng: -122.3955, city: 'San Francisco', state: 'CA' },
    { zip: '94107', lat: 37.7625, lng: -122.3987, city: 'San Francisco', state: 'CA' },
    { zip: '94108', lat: 37.7915, lng: -122.4088, city: 'San Francisco', state: 'CA' },
    { zip: '94109', lat: 37.7944, lng: -122.4197, city: 'San Francisco', state: 'CA' },
    // Houston area
    { zip: '77001', lat: 29.7604, lng: -95.3698, city: 'Houston', state: 'TX' },
    { zip: '77002', lat: 29.7540, lng: -95.3672, city: 'Houston', state: 'TX' },
    { zip: '77003', lat: 29.7456, lng: -95.3484, city: 'Houston', state: 'TX' },
    { zip: '77004', lat: 29.7306, lng: -95.3715, city: 'Houston', state: 'TX' },
    { zip: '77005', lat: 29.7214, lng: -95.4230, city: 'Houston', state: 'TX' },
    // Additional cities
    { zip: '98101', lat: 47.6124, lng: -122.3406, city: 'Seattle', state: 'WA' },
    { zip: '98102', lat: 47.6366, lng: -122.3213, city: 'Seattle', state: 'WA' },
    { zip: '98103', lat: 47.6807, lng: -122.3437, city: 'Seattle', state: 'WA' },
    { zip: '02101', lat: 42.3601, lng: -71.0589, city: 'Boston', state: 'MA' },
    { zip: '02108', lat: 42.3573, lng: -71.0628, city: 'Boston', state: 'MA' },
    { zip: '02109', lat: 42.3618, lng: -71.0542, city: 'Boston', state: 'MA' },
    { zip: '20001', lat: 38.9072, lng: -77.0097, city: 'Washington', state: 'DC' },
    { zip: '20002', lat: 38.9016, lng: -76.9909, city: 'Washington', state: 'DC' },
    { zip: '20003', lat: 38.8804, lng: -77.0000, city: 'Washington', state: 'DC' },
    { zip: '33101', lat: 25.7617, lng: -80.1918, city: 'Miami', state: 'FL' },
    { zip: '33109', lat: 25.7707, lng: -80.1473, city: 'Miami', state: 'FL' },
    { zip: '33130', lat: 25.7734, lng: -80.2095, city: 'Miami', state: 'FL' },
    { zip: '75201', lat: 32.7767, lng: -96.7970, city: 'Dallas', state: 'TX' },
    { zip: '75202', lat: 32.7779, lng: -96.8025, city: 'Dallas', state: 'TX' },
    { zip: '75204', lat: 32.7959, lng: -96.7718, city: 'Dallas', state: 'TX' },
  ];

  // Insert ZIP codes
  const insertZip = db.prepare('INSERT OR IGNORE INTO zip_codes (zip, lat, lng, city, state) VALUES (?, ?, ?, ?, ?)');
  const insertNearby = db.prepare('INSERT OR IGNORE INTO zip_nearby (zip, nearby_zip, distance_miles) VALUES (?, ?, ?)');

  const transaction = db.transaction(() => {
    for (const z of zips) {
      insertZip.run(z.zip, z.lat, z.lng, z.city, z.state);
    }

    // Calculate nearby ZIPs (within ~5 miles)
    for (let i = 0; i < zips.length; i++) {
      for (let j = 0; j < zips.length; j++) {
        if (i === j) continue;
        const dist = haversineDistance(zips[i].lat, zips[i].lng, zips[j].lat, zips[j].lng);
        if (dist <= 5.0) {
          insertNearby.run(zips[i].zip, zips[j].zip, Math.round(dist * 100) / 100);
        }
      }
    }
  });

  transaction();
  console.log(`Seeded ${zips.length} ZIP codes with nearby relationships`);
}

// Haversine distance calculation in miles
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

module.exports = { getDb, initializeDatabase, haversineDistance };