const { isShopifyConfigured } = require('../services/shopifyService');

async function requestCollaboratorAccess(req, res, next) {
  try {
    const { storeUrl, collaboratorCode } = req.body;
    if (!storeUrl || !collaboratorCode) {
      return res.status(400).json({ success: false, message: 'storeUrl and collaboratorCode are required', error: {} });
    }
    const domain = storeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!/^[a-zA-Z0-9-_]+$/.test(collaboratorCode)) {
      return res.status(400).json({ success: false, message: 'Invalid collaborator code format', error: {} });
    }
    const configured = isShopifyConfigured();
    return res.status(200).json({
      success: true,
      message: configured ? 'Collaborator access request submitted' : 'Collaborator access request received (mock).',
      data: { storeDomain: domain, requestId: `req_${Date.now()}` },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { requestCollaboratorAccess };
