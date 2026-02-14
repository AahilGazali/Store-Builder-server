const { shopifyGet, shopifyPost, shopifyPut, isShopifyConfigured } = require('../services/shopifyService');
const { addActivity } = require('../services/activityService');

async function getThemes(req, res, next) {
  try {
    if (!isShopifyConfigured()) {
      return res.json({ success: true, message: 'Themes (mock mode)', data: { themes: [] } });
    }
    const data = await shopifyGet('/themes.json');
    return res.json({ success: true, message: 'Themes retrieved', data: data.themes || [] });
  } catch (err) {
    next(err);
  }
}

async function duplicateTheme(req, res, next) {
  try {
    const { themeId } = req.body;
    if (!themeId) return res.status(400).json({ success: false, message: 'themeId is required', error: {} });
    if (!isShopifyConfigured()) {
      addActivity({ type: 'theme_duplicated', label: 'Theme duplicated', detail: `Theme ${themeId}`, path: '/themes' });
      return res.status(201).json({
        success: true,
        message: 'Theme duplicated (mock). Connect Shopify for real theme actions.',
        data: { id: `mock_${themeId}_${Date.now()}`, theme_id: themeId },
      });
    }
    const data = await shopifyPost(`/themes/${themeId}/duplicate.json`);
    addActivity({ type: 'theme_duplicated', label: 'Theme duplicated', detail: data.theme?.name || `Theme ${themeId}`, path: '/themes' });
    return res.status(201).json({ success: true, message: 'Theme duplicated', data: data.theme || data });
  } catch (err) {
    const status = err.statusCode || err.response?.status;
    const body = err.response?.data || err.details || {};
    const shopifyMsg = body.errors?.message || (typeof body.errors === 'string' ? body.errors : null) || err.message;
    if (status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Theme not found. The theme may have been deleted or the ID is invalid.',
        error: {},
      });
    }
    if (status === 422 || status === 403) {
      return res.status(status).json({
        success: false,
        message: shopifyMsg || 'Theme cannot be duplicated. You may need write_themes permission or the theme may be locked.',
        error: {},
      });
    }
    next(err);
  }
}

async function publishTheme(req, res, next) {
  try {
    const { themeId } = req.body;
    if (!themeId) return res.status(400).json({ success: false, message: 'themeId is required', error: {} });
    if (!isShopifyConfigured()) {
      addActivity({ type: 'theme_published', label: 'Theme published', detail: `Theme ${themeId}`, path: '/themes' });
      return res.json({
        success: true,
        message: 'Theme published (mock). Connect Shopify for real theme actions.',
        data: { themeId },
      });
    }
    await shopifyPut(`/themes/${themeId}.json`, { theme: { role: 'main' } });
    addActivity({ type: 'theme_published', label: 'Theme published as main', detail: `Theme ${themeId}`, path: '/themes' });
    return res.json({ success: true, message: 'Theme published as main', data: { themeId } });
  } catch (err) {
    const status = err.statusCode || err.response?.status;
    const body = err.response?.data || err.details || {};
    const shopifyMsg = body.errors?.message || (typeof body.errors === 'string' ? body.errors : null) || err.message;
    if (status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Theme not found. Use a valid theme ID from the list.',
        error: {},
      });
    }
    if (status === 422 || status === 403) {
      return res.status(status).json({
        success: false,
        message: shopifyMsg || 'Theme cannot be published. Check write_themes permission.',
        error: {},
      });
    }
    next(err);
  }
}

async function addSection(req, res, next) {
  try {
    const { themeId, sectionName, liquidContent } = req.body;
    if (!themeId || !sectionName) return res.status(400).json({ success: false, message: 'themeId and sectionName are required', error: {} });
    if (!isShopifyConfigured()) {
      addActivity({ type: 'section_added', label: 'Section added', detail: sectionName, path: '/themes' });
      return res.status(201).json({
        success: true,
        message: 'Section added (mock). Connect Shopify for real theme edits.',
        data: { key: `sections/${sectionName}.liquid`, theme_id: themeId },
      });
    }
    const content = liquidContent || `{% comment %} Section: ${sectionName} {% endcomment %}\n<div class="section-${sectionName}"></div>`;
    const data = await shopifyPut(`/themes/${themeId}/assets.json`, { asset: { key: `sections/${sectionName}.liquid`, value: content } });
    addActivity({ type: 'section_added', label: 'Section added', detail: sectionName, path: '/themes' });
    return res.status(201).json({ success: true, message: 'Custom section file created', data: data.asset || data });
  } catch (err) {
    const status = err.statusCode || err.response?.status;
    if (status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Theme not found. Use a theme ID from the Theme Manager (duplicate a theme first, then use that ID).',
        error: {},
      });
    }
    next(err);
  }
}

module.exports = { getThemes, duplicateTheme, publishTheme, addSection };
