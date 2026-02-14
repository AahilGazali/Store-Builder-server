const { shopifyGet, shopifyPost, isShopifyConfigured } = require('../services/shopifyService');
const { addActivity } = require('../services/activityService');

// In-memory mock when Shopify is not configured (no account needed)
const mockCustomCollections = [];
const mockSmartCollections = [];

async function createCollection(req, res, next) {
  try {
    const { title, body_html } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'title is required', error: {} });

    if (!isShopifyConfigured()) {
      const id = `mock_c_${Date.now()}`;
      const col = { id, title, body_html: body_html || '', updated_at: new Date().toISOString() };
      mockCustomCollections.push(col);
      addActivity({ type: 'collection_created', label: 'Collection created', detail: title, path: '/collections' });
      return res.status(201).json({ success: true, message: 'Manual collection created (mock)', data: col });
    }

    const data = await shopifyPost('/custom_collections.json', { custom_collection: { title, body_html: body_html || '' } });
    addActivity({ type: 'collection_created', label: 'Collection created', detail: title, path: '/collections' });
    return res.status(201).json({ success: true, message: 'Manual collection created', data: data.custom_collection || data });
  } catch (err) {
    next(err);
  }
}

async function createAutomatedCollection(req, res, next) {
  try {
    const { title, body_html, rules } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'title is required', error: {} });

    if (!isShopifyConfigured()) {
      const id = `mock_s_${Date.now()}`;
      const col = {
        id,
        title,
        body_html: body_html || '',
        rules: Array.isArray(rules) ? rules : [],
        updated_at: new Date().toISOString(),
      };
      mockSmartCollections.push(col);
      addActivity({ type: 'collection_created', label: 'Automated collection created', detail: title, path: '/collections' });
      return res.status(201).json({ success: true, message: 'Automated collection created (mock)', data: col });
    }

    const data = await shopifyPost('/smart_collections.json', {
      smart_collection: {
        title,
        body_html: body_html || '',
        rules: Array.isArray(rules) ? rules : [{ column: 'title', relation: 'contains', condition: '' }],
        disjunctive: false,
      },
    });
    addActivity({ type: 'collection_created', label: 'Automated collection created', detail: title, path: '/collections' });
    return res.status(201).json({ success: true, message: 'Automated collection created', data: data.smart_collection || data });
  } catch (err) {
    next(err);
  }
}

async function getCollections(req, res, next) {
  try {
    if (!isShopifyConfigured()) {
      return res.json({
        success: true,
        message: 'Collections (mock)',
        data: { custom_collections: mockCustomCollections, smart_collections: mockSmartCollections },
      });
    }
    const [customRes, smartRes] = await Promise.all([
      shopifyGet('/custom_collections.json', { limit: 250 }),
      shopifyGet('/smart_collections.json', { limit: 250 }),
    ]);
    return res.json({
      success: true,
      message: 'Collections retrieved',
      data: { custom_collections: customRes.custom_collections || [], smart_collections: smartRes.smart_collections || [] },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { createCollection, createAutomatedCollection, getCollections };
