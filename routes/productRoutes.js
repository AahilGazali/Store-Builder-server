const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const { createProduct, uploadCsv, getProducts } = require('../controllers/productController');

const router = express.Router();

router.post(
  '/create',
  [
    body('title').notEmpty().trim(),
    body('body_html').optional().trim(),
    body('vendor').optional().trim(),
    body('product_type').optional().trim(),
    body('status').optional().isIn(['draft', 'active', 'archived']),
    body('variants').optional().isArray(),
    body('variants.*.price').optional().trim(),
    body('variants.*.sku').optional().trim(),
    body('variants.*.inventory_quantity').optional().isInt({ min: 0 }),
  ],
  validateRequest,
  createProduct
);

router.post('/upload-csv', uploadCsv);
router.get('/', getProducts);

module.exports = router;
