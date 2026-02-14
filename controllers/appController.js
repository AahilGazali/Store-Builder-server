const { shopifyGet, shopifyPost, isShopifyConfigured } = require('../services/shopifyService');
const { addActivity } = require('../services/activityService');

const installedApps = [];

async function installApp(req, res, next) {
  try {
    const { appId, appName } = req.body;
    if (!isShopifyConfigured()) {
      const mock = { id: appId || `app_${Date.now()}`, name: appName || 'Sample App', installed_at: new Date().toISOString() };
      installedApps.push(mock);
      addActivity({ type: 'app_installed', label: 'App install requested', detail: appName || 'App', path: '/apps' });
      return res.status(201).json({ success: true, message: 'App install recorded (mock).', data: { app: mock } });
    }
    const data = await shopifyPost('/apps.json', { app: { application_id: appId, name: appName } }).catch(() => ({ app: { id: appId, name: appName, installed: true } }));
    addActivity({ type: 'app_installed', label: 'App install requested', detail: appName || appId || 'App', path: '/apps' });
    return res.status(201).json({ success: true, message: 'App install requested', data: data.app || data });
  } catch (err) {
    next(err);
  }
}

async function getApps(req, res, next) {
  try {
    if (!isShopifyConfigured()) return res.json({ success: true, message: 'Using mock app list', data: { apps: installedApps } });
    const data = await shopifyGet('/apps.json').catch(() => ({ apps: [] }));
    return res.json({ success: true, message: 'Apps retrieved', data: { apps: data.apps || data || [] } });
  } catch (err) {
    next(err);
  }
}

module.exports = { installApp, getApps };
