/**
 * Shopify Store Builder & Management System - Main Server Entry
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const storeRoutes = require('./routes/storeRoutes');
const collaboratorRoutes = require('./routes/collaboratorRoutes');
const themeRoutes = require('./routes/themeRoutes');
const productRoutes = require('./routes/productRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const appRoutes = require('./routes/appRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const activityRoutes = require('./routes/activityRoutes');

const { errorHandler } = require('./middleware/errorHandler');
const { isShopifyConfigured } = require('./services/shopifyService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/stores', storeRoutes);
app.use('/api/collaborator', collaboratorRoutes);
app.use('/api/themes', themeRoutes);
app.use('/api/products', productRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/apps', appRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/activity', activityRoutes);

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

app.get('/api/status', (req, res) => {
  res.json({ success: true, shopifyConnected: isShopifyConfigured() });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', path: req.path });
});

app.use(errorHandler);

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Shopify Store Builder API running on http://localhost:${port}`);
    console.log(`Health: http://localhost:${port}/health`);
    console.log(`Shopify: ${isShopifyConfigured() ? 'Connected (real mode)' : 'Not configured (mock mode) — add SHOPIFY_STORE_URL and SHOPIFY_ACCESS_TOKEN to server/.env'}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Either stop the other process or set PORT to a different number (e.g. 5001).`);
      process.exit(1);
    }
    throw err;
  });
}

startServer(PORT);

module.exports = app;
