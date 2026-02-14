const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const {
  getThemes,
  duplicateTheme,
  publishTheme,
  addSection,
} = require('../controllers/themeController');

const router = express.Router();

router.get('/', getThemes);

router.post(
  '/duplicate',
  [body('themeId').notEmpty().trim()],
  validateRequest,
  duplicateTheme
);

router.post(
  '/publish',
  [body('themeId').notEmpty().trim()],
  validateRequest,
  publishTheme
);

router.post(
  '/add-section',
  [
    body('themeId').notEmpty().trim(),
    body('sectionName').notEmpty().trim().matches(/^[a-zA-Z0-9_-]+$/),
    body('liquidContent').optional().trim(),
  ],
  validateRequest,
  addSection
);

module.exports = router;
