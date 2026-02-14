const fs = require('fs');
const csv = require('csv-parser');

const REQUIRED_HEADERS = ['title', 'body_html', 'vendor', 'price', 'sku', 'inventory_quantity'];

function validateHeaders(headers) {
  const normalized = headers.map((h) => (h || '').trim().toLowerCase());
  const missing = REQUIRED_HEADERS.filter((req) => !normalized.includes(req));
  return { valid: missing.length === 0, missing };
}

function parseCsvFile(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headersChecked = false;
    const stream = fs.createReadStream(filePath)
      .pipe(csv({ skipLines: 0 }))
      .on('data', (row) => {
        if (!headersChecked) {
          const headers = Object.keys(row).map((k) => k.trim());
          const { valid, missing } = validateHeaders(headers);
          if (!valid) {
            stream.destroy();
            return reject(new Error(`CSV missing required headers: ${missing.join(', ')}`));
          }
          headersChecked = true;
        }
        const sanitized = {};
        for (const [key, value] of Object.entries(row)) {
          const k = key.trim().toLowerCase();
          sanitized[k] = typeof value === 'string' ? value.trim() : value;
        }
        rows.push(sanitized);
      })
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

function getRequiredHeaders() {
  return [...REQUIRED_HEADERS];
}

module.exports = { parseCsvFile, validateHeaders, getRequiredHeaders, REQUIRED_HEADERS };
