const { addActivity } = require('../services/activityService');
const { loadStores, saveStores } = require('../services/storeStorage');

// Load stores from file on startup; persist after every create/transfer
let stores = loadStores();

async function createStore(req, res, next) {
  try {
    const { name, email } = req.body;
    const storeName = name || 'Development Store';
    const store = {
      id: `dev_${Date.now()}`,
      name: storeName,
      email: email || '',
      myshopify_domain: `dev-store-${Date.now()}.myshopify.com`,
      created_at: new Date().toISOString(),
    };
    stores.push(store);
    saveStores(stores);
    addActivity({ type: 'store_created', label: 'Store created', detail: storeName, path: '/stores' });
    return res.status(201).json({ success: true, message: 'Development store created (simulated)', data: { store } });
  } catch (err) {
    next(err);
  }
}

async function transferStore(req, res, next) {
  try {
    const { storeId, newOwnerEmail } = req.body;
    const store = stores.find((s) => s.id === storeId);
    if (!store) return res.status(404).json({ success: false, message: 'Store not found', error: { storeId } });
    store.transferred_to = newOwnerEmail;
    store.transferred_at = new Date().toISOString();
    saveStores(stores);
    addActivity({ type: 'store_transfer', label: 'Store transfer initiated', detail: store.name, path: '/stores' });
    return res.json({ success: true, message: 'Store transfer initiated (mock)', data: { store } });
  } catch (err) {
    next(err);
  }
}

async function getStores(req, res, next) {
  try {
    return res.json({ success: true, message: 'Stores retrieved', data: { stores } });
  } catch (err) {
    next(err);
  }
}

module.exports = { createStore, transferStore, getStores };
