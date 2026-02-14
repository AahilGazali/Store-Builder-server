const { shopifyGet, shopifyPut, isShopifyConfigured } = require('../services/shopifyService');
const { addActivity } = require('../services/activityService');

// In-memory store for payment gateway name (Shopify doesn't have a simple "gateway name" field in Shop API)
let storedPaymentGateway = null;

async function getPaymentSettings(req, res, next) {
  try {
    let currency = 'USD';
    if (isShopifyConfigured()) {
      try {
        const data = await shopifyGet('/shop.json');
        currency = data.shop?.currency || currency;
      } catch (e) {
        console.warn('Could not fetch shop currency', e.message);
      }
    }
    return res.json({
      success: true,
      data: {
        currency,
        paymentGateway: storedPaymentGateway || '',
      },
    });
  } catch (err) {
    next(err);
  }
}

async function configurePayment(req, res, next) {
  try {
    const { currency, paymentGateway } = req.body;
    const gatewayName = typeof paymentGateway === 'string'
      ? paymentGateway
      : (paymentGateway && paymentGateway.name) ? paymentGateway.name : null;
    if (!currency && !gatewayName) {
      return res.status(400).json({ success: false, message: 'Provide at least one of: currency or payment gateway name', error: {} });
    }
    if (!isShopifyConfigured()) {
      if (gatewayName) storedPaymentGateway = gatewayName;
      addActivity({ type: 'payment_updated', label: 'Payment settings saved', detail: currency || gatewayName || 'Settings updated', path: '/payments' });
      return res.json({
        success: true,
        message: 'Payment settings saved.',
        data: { currency: currency || null, paymentGateway: gatewayName || null, updated_at: new Date().toISOString() },
      });
    }
    const updates = { paymentGateway: gatewayName || storedPaymentGateway };
    if (gatewayName) storedPaymentGateway = gatewayName;
    if (currency) {
      try {
        await shopifyPut('/shop.json', { shop: { currency } });
        updates.currency = currency;
      } catch (e) {
        console.warn('Currency update failed (Shopify may not allow changing currency via API)', e.message);
        return res.status(400).json({
          success: false,
          message: 'Currency could not be updated. Change it in Shopify Admin: Settings → Store details.',
          error: {},
        });
      }
    }
    addActivity({ type: 'payment_updated', label: 'Payment settings updated', detail: updates.currency || updates.paymentGateway || 'Settings updated', path: '/payments' });
    return res.json({ success: true, message: 'Payment settings updated', data: { ...updates, updated_at: new Date().toISOString() } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getPaymentSettings, configurePayment };
