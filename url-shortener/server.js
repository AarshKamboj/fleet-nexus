const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_FILE = path.join(__dirname, 'urls.json');

app.use(cors());
app.use(express.json());

// Initialize shared datastore if not present
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({}, null, 2));
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Middleware to tag every response with the handling instance port
app.use((req, res, next) => {
  res.setHeader('X-Served-By', `Instance-Port-${PORT}`);
  console.log(`[Instance :${PORT}] ${req.method} ${req.originalUrl}`);
  next();
});

// 1. Health Check (proves instance is alive)
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    instancePort: PORT,
    pid: process.pid,
    timestamp: new Date().toISOString(),
  });
});

// 2. Create Short URL (supports both /shorten and /api/shorten)
const createShortUrl = (req, res) => {
  const longUrl = req.body.longUrl || req.body.url;
  if (!longUrl) {
    return res.status(400).json({ error: 'longUrl is required' });
  }

  const db = readDB();
  const shortCode = req.body.customAlias || crypto.randomBytes(3).toString('hex');

  if (db[shortCode]) {
    return res.status(409).json({ error: 'Alias already in use' });
  }

  const host = req.get('host');
  const record = {
    shortCode,
    longUrl,
    shortUrl: `http://${host}/${shortCode}`,
    clicks: 0,
    createdByInstance: PORT,
    createdAt: new Date().toISOString(),
  };

  db[shortCode] = record;
  writeDB(db);

  res.status(201).json({
    ...record,
    handledByInstance: PORT,
  });
};

app.post('/shorten', createShortUrl);
app.post('/api/shorten', createShortUrl);

// 3. Get All URLs & Analytics
app.get('/api/urls', (req, res) => {
  const db = readDB();
  res.json({
    handledByInstance: PORT,
    totalUrls: Object.keys(db).length,
    urls: Object.values(db),
  });
});

// 4. Get Stats for a Specific Short Code
app.get('/api/stats/:shortCode', (req, res) => {
  const db = readDB();
  const entry = db[req.params.shortCode];
  if (!entry) {
    return res.status(404).json({ error: 'Short URL not found' });
  }
  res.json({ ...entry, handledByInstance: PORT });
});

// 5. Delete a Short URL
app.delete('/api/urls/:shortCode', (req, res) => {
  const db = readDB();
  if (!db[req.params.shortCode]) {
    return res.status(404).json({ error: 'Short URL not found' });
  }
  delete db[req.params.shortCode];
  writeDB(db);
  res.json({ message: 'Deleted successfully', handledByInstance: PORT });
});

// 6. Redirect Endpoint (must stay last so it doesn't shadow /api routes)
app.get('/:shortCode', (req, res) => {
  const db = readDB();
  const entry = db[req.params.shortCode];

  if (!entry) {
    return res.status(404).json({ error: 'Short URL not found', handledByInstance: PORT });
  }

  entry.clicks += 1;
  db[req.params.shortCode] = entry;
  writeDB(db);

  res.redirect(302, entry.longUrl);
});

app.listen(PORT, () => {
  console.log(`URL Shortener Instance running on http://localhost:${PORT}`);
});