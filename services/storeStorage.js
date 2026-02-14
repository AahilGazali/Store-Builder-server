/**
 * Persist stores to a JSON file so they survive server restarts.
 * File is stored in server/data/stores.json (relative to this file).
 */

const fs = require('fs');
const path = require('path');

// Use absolute path so it works regardless of process cwd
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const STORES_FILE = path.resolve(DATA_DIR, 'stores.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStores() {
  try {
    ensureDataDir();
    if (fs.existsSync(STORES_FILE)) {
      const raw = fs.readFileSync(STORES_FILE, 'utf8');
      const data = JSON.parse(raw);
      const list = Array.isArray(data) ? data : [];
      if (list.length > 0) {
        console.log(`[storeStorage] Loaded ${list.length} store(s) from ${STORES_FILE}`);
      }
      return list;
    }
  } catch (e) {
    console.warn('[storeStorage] Could not load stores:', e.message);
  }
  return [];
}

function saveStores(stores) {
  try {
    ensureDataDir();
    fs.writeFileSync(STORES_FILE, JSON.stringify(stores, null, 2), 'utf8');
  } catch (e) {
    console.error('[storeStorage] Could not save stores:', e.message);
  }
}

module.exports = { loadStores, saveStores };
