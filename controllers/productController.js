const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { shopifyGet, shopifyPost, isShopifyConfigured } = require('../services/shopifyService');
const { parseCsvFile, getRequiredHeaders } = require('../services/csvService');
const { addActivity } = require('../services/activityService');

// In-memory mock when Shopify is not configured (no account needed)
const mockProducts = [];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${(file.originalname || 'file').replace(/[^a-zA-Z0-9.-]/g, '_')}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname || '').toLowerCase() !== '.csv') return cb(new Error('Only CSV files allowed'));
    cb(null, true);
  },
}).single('file');

async function createProduct(req, res, next) {
  try {
    const { title, body_html, vendor, product_type, status, variants } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'title is required', error: {} });

    if (!isShopifyConfigured()) {
      const id = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const v = Array.isArray(variants) && variants.length ? variants[0] : {};
      const product = {
        id,
        title,
        body_html: body_html || '',
        vendor: vendor || '',
        product_type: product_type || '',
        status: status || 'draft',
        variants: [{ price: String(v.price ?? '0'), sku: v.sku || '', inventory_quantity: parseInt(v.inventory_quantity, 10) || 0 }],
        created_at: new Date().toISOString(),
      };
      mockProducts.push(product);
      addActivity({ type: 'product_created', label: 'Product created', detail: title, path: '/products' });
      return res.status(201).json({ success: true, message: 'Product created (mock)', data: product });
    }

    const product = {
      product: {
        title,
        body_html: body_html || '',
        vendor: vendor || '',
        product_type: product_type || '',
        status: status || 'draft',
        variants: Array.isArray(variants) && variants.length
          ? variants.map((v) => ({ price: String(v.price ?? '0'), sku: v.sku || '', inventory_quantity: parseInt(v.inventory_quantity, 10) || 0 }))
          : [{ price: '0', sku: '', inventory_quantity: 0 }],
      },
    };
    const data = await shopifyPost('/products.json', product);
    addActivity({ type: 'product_created', label: 'Product created', detail: title, path: '/products' });
    return res.status(201).json({ success: true, message: 'Product created', data: data.product || data });
  } catch (err) {
    next(err);
  }
}

async function uploadCsv(req, res, next) {
  let filePath = null;
  try {
    await new Promise((resolve, reject) => {
      upload(req, res, (err) => {
        if (err) return reject(err);
        if (!req.file || !req.file.path) return reject(new Error('No file uploaded'));
        resolve();
      });
    });
    filePath = req.file.path;
    const rows = await parseCsvFile(filePath);
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'CSV has no data rows', error: { requiredHeaders: getRequiredHeaders() } });
    }

    if (!isShopifyConfigured()) {
      const results = { created: [], errors: [] };
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const id = `mock_${Date.now()}_${i}`;
        const product = {
          id,
          title: row.title || 'Untitled',
          body_html: row.body_html || '',
          vendor: row.vendor || '',
          variants: [{ price: String(row.price ?? '0'), sku: row.sku || '', inventory_quantity: parseInt(row.inventory_quantity, 10) || 0 }],
          created_at: new Date().toISOString(),
        };
        mockProducts.push(product);
        results.created.push({ index: i + 1, id, title: product.title });
      }
      addActivity({ type: 'products_uploaded', label: 'Products uploaded (CSV)', detail: `${results.created.length} products from CSV`, path: '/products' });
      return res.status(200).json({
        success: true,
        message: `Processed ${rows.length} rows (mock): ${results.created.length} created`,
        data: results,
      });
    }

    const results = { created: [], errors: [] };
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        const data = await shopifyPost('/products.json', {
          product: {
            title: row.title || 'Untitled',
            body_html: row.body_html || '',
            vendor: row.vendor || '',
            variants: [{ price: String(row.price ?? '0'), sku: row.sku || '', inventory_quantity: parseInt(row.inventory_quantity, 10) || 0 }],
          },
        });
        results.created.push({ index: i + 1, id: data.product?.id, title: data.product?.title });
      } catch (err) {
        results.errors.push({ index: i + 1, message: err.message || 'Create failed', row: row.title });
      }
    }
    addActivity({ type: 'products_uploaded', label: 'Products uploaded (CSV)', detail: `${results.created.length} created, ${results.errors.length} errors`, path: '/products' });
    return res.status(200).json({
      success: true,
      message: `Processed ${rows.length} rows: ${results.created.length} created, ${results.errors.length} errors`,
      data: results,
    });
  } catch (err) {
    next(err);
  } finally {
    if (filePath && fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (e) { console.error('Failed to delete temp CSV', e); }
    }
  }
}

async function getProducts(req, res, next) {
  try {
    if (!isShopifyConfigured()) {
      return res.json({ success: true, message: 'Products (mock)', data: { products: mockProducts } });
    }
    const data = await shopifyGet('/products.json', { limit: 250 });
    return res.json({ success: true, message: 'Products retrieved', data: { products: data.products || [] } });
  } catch (err) {
    next(err);
  }
}

module.exports = { createProduct, uploadCsv, getProducts };
