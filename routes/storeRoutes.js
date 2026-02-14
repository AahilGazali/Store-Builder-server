const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const { createStore, transferStore, getStores } = require('../controllers/storeController');

const router = express.Router();

router.post(
  '/create',
  [
    body('name').optional().trim().isLength({ max: 255 }),
    body('email').optional().trim().isEmail(),
  ],
  validateRequest,
  createStore
);

router.post(
  '/transfer',
  [
    body('storeId').notEmpty().trim(),
    body('newOwnerEmail').notEmpty().trim().isEmail(),
  ],
  validateRequest,
  transferStore
);

router.get('/', getStores);

module.exports = router;
