const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');
const { getPaymentSettings, configurePayment } = require('../controllers/paymentController');

const router = express.Router();

router.get('/settings', getPaymentSettings);

router.post(
  '/configure',
  [
    body('currency').optional().trim().isLength({ min: 3, max: 3 }),
    body('paymentGateway').optional(),
  ],
  validateRequest,
  configurePayment
);

module.exports = router;
