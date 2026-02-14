const getShopifyConfig = () => {
  const storeUrl = (process.env.SHOPIFY_STORE_URL || '').replace(/\/$/, '').replace(/^http:\/\//, 'https://');
  const apiVersion = process.env.SHOPIFY_API_VERSION || '2024-01';
  return {
    apiKey: process.env.SHOPIFY_API_KEY,
    apiSecret: process.env.SHOPIFY_API_SECRET,
    accessToken: process.env.SHOPIFY_ACCESS_TOKEN,
    storeUrl,
    apiVersion,
    baseUrl: storeUrl ? `https://${storeUrl.replace(/^https?:\/\//, '')}/admin/api/${apiVersion}` : null,
  };
};

module.exports = { getShopifyConfig };
