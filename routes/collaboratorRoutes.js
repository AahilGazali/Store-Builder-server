const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const { requestCollaboratorAccess } = require('../controllers/collaboratorController');

const router = express.Router();

router.post(
  '/request',
  [
    body('storeUrl').notEmpty().trim(),
    body('collaboratorCode').notEmpty().trim().isLength({ min: 1, max: 100 }),
  ],
  validateRequest,
  requestCollaboratorAccess
);

module.exports = router;
