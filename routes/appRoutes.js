const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const { installApp, getApps } = require('../controllers/appController');

const router = express.Router();

router.post(
  '/install',
  [
    body('appId').optional().trim(),
    body('appName').optional().trim(),
  ],
  validateRequest,
  installApp
);

router.get('/', getApps);

module.exports = router;
