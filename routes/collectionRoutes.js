const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const {
  createCollection,
  createAutomatedCollection,
  getCollections,
} = require('../controllers/collectionController');

const router = express.Router();

router.post(
  '/create',
  [
    body('title').notEmpty().trim(),
    body('body_html').optional().trim(),
  ],
  validateRequest,
  createCollection
);

router.post(
  '/create-automated',
  [
    body('title').notEmpty().trim(),
    body('body_html').optional().trim(),
    body('rules').optional().isArray(),
  ],
  validateRequest,
  createAutomatedCollection
);

router.get('/', getCollections);

module.exports = router;
