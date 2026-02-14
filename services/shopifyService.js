const axios = require('axios');
const { getShopifyConfig } = require('../config/shopifyConfig');

function getShopifyClient() {
  const { accessToken, baseUrl } = getShopifyConfig();
  if (!baseUrl || !accessToken) throw new Error('Shopify config incomplete: SHOPIFY_STORE_URL and SHOPIFY_ACCESS_TOKEN required');
  return axios.create({
    baseURL: baseUrl,
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': accessToken },
  });
}

async function shopifyGet(path, params = {}) {
  try {
    const client = getShopifyClient();
    const { data } = await client.get(path, { params });
    return data;
  } catch (err) {
    const error = new Error(err.response?.data?.errors?.message || err.message || 'Shopify API request failed');
    error.statusCode = err.response?.status || 502;
    error.details = err.response?.data || {};
    throw error;
  }
}

async function shopifyPost(path, body = {}) {
  try {
    const client = getShopifyClient();
    const { data } = await client.post(path, body);
    return data;
  } catch (err) {
    const error = new Error(err.response?.data?.errors?.message || err.message || 'Shopify API request failed');
    error.statusCode = err.response?.status || 502;
    error.details = err.response?.data || {};
    throw error;
  }
}

async function shopifyPut(path, body = {}) {
  try {
    const client = getShopifyClient();
    const { data } = await client.put(path, body);
    return data;
  } catch (err) {
    const error = new Error(err.response?.data?.errors?.message || err.message || 'Shopify API request failed');
    error.statusCode = err.response?.status || 502;
    error.details = err.response?.data || {};
    throw error;
  }
}

function isShopifyConfigured() {
  const { storeUrl, accessToken } = getShopifyConfig();
  return !!(storeUrl && accessToken);
}

module.exports = { getShopifyClient, shopifyGet, shopifyPost, shopifyPut, getShopifyConfig, isShopifyConfigured };
