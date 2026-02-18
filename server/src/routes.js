const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('./database');
const { generateOutfit } = require('./anthropic');

const router = express.Router();
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Multer config
function createStorage(subfolder) {
  return multer.diskStorage({
    destination: path.join(UPLOADS_DIR, subfolder),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${uuidv4()}${ext}`);
    },
  });
}

const uploadSelfie = multer({
  storage: createStorage('selfies'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const uploadCloset = multer({
  storage: createStorage('closet'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

// --- Self Photos ---

router.post('/self-photos', uploadSelfie.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const db = getDb();
  const id = uuidv4();
  db.prepare(
    'INSERT INTO self_photos (id, filename, original_name) VALUES (?, ?, ?)'
  ).run(id, req.file.filename, req.file.originalname);
  res.json({ id, filename: req.file.filename });
});

router.get('/self-photos', (_req, res) => {
  const db = getDb();
  const photos = db.prepare('SELECT * FROM self_photos ORDER BY created_at DESC').all();
  res.json(photos);
});

router.delete('/self-photos/:id', (req, res) => {
  const db = getDb();
  const photo = db.prepare('SELECT * FROM self_photos WHERE id = ?').get(req.params.id);
  if (!photo) return res.status(404).json({ error: 'Not found' });
  const fs = require('fs');
  const filepath = path.join(UPLOADS_DIR, 'selfies', photo.filename);
  if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  db.prepare('DELETE FROM self_photos WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Closet Items ---

router.post('/closet', uploadCloset.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const db = getDb();
  const id = uuidv4();
  const { item_type = 'top', color = '', season = 'all', label = '' } = req.body;
  db.prepare(
    'INSERT INTO closet_items (id, filename, original_name, item_type, color, season, label) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.file.filename, req.file.originalname, item_type, color, season, label);
  res.json({ id, filename: req.file.filename, item_type, color, season, label });
});

router.get('/closet', (_req, res) => {
  const db = getDb();
  const items = db.prepare('SELECT * FROM closet_items ORDER BY created_at DESC').all();
  res.json(items);
});

router.patch('/closet/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM closet_items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  const { item_type, color, season, label } = req.body;
  db.prepare(
    'UPDATE closet_items SET item_type = ?, color = ?, season = ?, label = ? WHERE id = ?'
  ).run(
    item_type ?? item.item_type,
    color ?? item.color,
    season ?? item.season,
    label ?? item.label,
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM closet_items WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/closet/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM closet_items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  const fs = require('fs');
  const filepath = path.join(UPLOADS_DIR, 'closet', item.filename);
  if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  db.prepare('DELETE FROM closet_items WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Outfit Generation ---

router.post('/outfits/generate', async (req, res) => {
  try {
    const { occasion } = req.body;
    if (!occasion) return res.status(400).json({ error: 'Occasion is required' });

    const db = getDb();
    const closetItems = db.prepare('SELECT * FROM closet_items').all();
    if (closetItems.length === 0) {
      return res.status(400).json({ error: 'No clothing items in closet' });
    }

    const result = await generateOutfit({
      closetItems,
      occasion,
      uploadsDir: UPLOADS_DIR,
    });

    const id = uuidv4();
    db.prepare(
      'INSERT INTO outfits (id, occasion, item_ids, ai_reasoning, ai_missing, ai_rating) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      occasion,
      JSON.stringify(result.selected_item_ids || []),
      result.reasoning || '',
      result.missing || '',
      result.rating || ''
    );

    const selectedItems = closetItems.filter((i) =>
      (result.selected_item_ids || []).includes(i.id)
    );

    res.json({
      id,
      occasion,
      items: selectedItems,
      reasoning: result.reasoning,
      missing: result.missing,
      rating: result.rating,
    });
  } catch (err) {
    console.error('Outfit generation error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate outfit' });
  }
});

// --- Outfit History ---

router.get('/outfits', (_req, res) => {
  const db = getDb();
  const outfits = db.prepare('SELECT * FROM outfits ORDER BY created_at DESC').all();
  const closetItems = db.prepare('SELECT * FROM closet_items').all();
  const itemMap = Object.fromEntries(closetItems.map((i) => [i.id, i]));

  const enriched = outfits.map((o) => {
    const itemIds = JSON.parse(o.item_ids);
    return {
      ...o,
      items: itemIds.map((id) => itemMap[id]).filter(Boolean),
    };
  });
  res.json(enriched);
});

router.patch('/outfits/:id/favorite', (req, res) => {
  const db = getDb();
  const outfit = db.prepare('SELECT * FROM outfits WHERE id = ?').get(req.params.id);
  if (!outfit) return res.status(404).json({ error: 'Not found' });
  const newFav = outfit.favorite ? 0 : 1;
  db.prepare('UPDATE outfits SET favorite = ? WHERE id = ?').run(newFav, req.params.id);
  res.json({ ...outfit, favorite: newFav });
});

router.delete('/outfits/:id', (req, res) => {
  const db = getDb();
  const outfit = db.prepare('SELECT * FROM outfits WHERE id = ?').get(req.params.id);
  if (!outfit) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM outfits WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
