# Shopify Store Builder & Management System – Backend

Production-ready Node.js/Express backend for store management, themes, products, collections, apps, and payments using the Shopify Admin API.

## Tech Stack

- **Node.js** + **Express.js**
- **Shopify Admin API** (REST, versioned)
- **dotenv** – environment variables
- **axios** – HTTP client for Shopify
- **multer** + **csv-parser** – CSV upload and parsing
- **morgan** – request logging
- **cors** – enabled
- **express-validator** – request validation

---

## Installation

1. **Clone/navigate to project**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment**
   - Copy `.env.example` to `.env`
   - Fill in Shopify credentials (see below)

   ```bash
   cp .env.example .env
   ```

4. **Shopify credentials**
   - Create a custom app in your Shopify admin (Settings → Apps and sales channels → Develop apps).
   - Get **Admin API access token** and set `SHOPIFY_ACCESS_TOKEN`.
   - Set `SHOPIFY_STORE_URL` to your store domain (e.g. `your-store.myshopify.com`).
   - Optionally set `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET` if you use them elsewhere.

---

## How to Run

```bash
npm start
```

Default port: **5000** (override with `PORT` in `.env`).

- API base: `http://localhost:5000`
- Health: `http://localhost:5000/health`

---

## API Endpoints

Base URL: `http://localhost:5000/api`

### 1) Store Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/stores/create` | Create client development store (simulated) |
| `POST` | `/stores/transfer` | Transfer store (mock) |
| `GET`  | `/stores` | List stores (in-memory) |

### 2) Collaborator Access

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/collaborator/request` | Request collaborator access (store URL + code) |

### 3) Theme Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/themes` | Get all themes |
| `POST` | `/themes/duplicate` | Duplicate theme (use before editing/publishing) |
| `POST` | `/themes/publish` | Publish theme as main |
| `POST` | `/themes/add-section` | Create custom Liquid section file |

### 4) Product Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/products/create` | Create product manually |
| `POST` | `/products/upload-csv` | Bulk create from CSV (multipart file) |

### 5) Collection Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/collections/create` | Create manual collection |
| `POST` | `/collections/create-automated` | Create automated (smart) collection |
| `GET`  | `/collections` | List collections |

### 6) App Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/apps/install` | Install app (API or mock) |
| `GET`  | `/apps` | List apps |

### 7) Payment Settings

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/payments/configure` | Update currency / payment gateway (mock) |

---

## Response Formats

**Success**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { }
}
```

**Error**
```json
{
  "success": false,
  "message": "Error message",
  "error": { }
}
```

---

## Postman Testing Examples

### Health check
- **GET** `http://localhost:5000/health`

### Create development store
- **POST** `http://localhost:5000/api/stores/create`  
- Body (raw JSON):
```json
{
  "name": "My Dev Store",
  "email": "dev@example.com"
}
```

### Request collaborator access
- **POST** `http://localhost:5000/api/collaborator/request`  
- Body (raw JSON):
```json
{
  "storeUrl": "https://my-store.myshopify.com",
  "collaboratorCode": "ABC123"
}
```

### Get themes
- **GET** `http://localhost:5000/api/themes`

### Duplicate theme
- **POST** `http://localhost:5000/api/themes/duplicate`  
- Body (raw JSON):
```json
{
  "themeId": "123456789"
}
```

### Create product (manual)
- **POST** `http://localhost:5000/api/products/create`  
- Body (raw JSON):
```json
{
  "title": "Test Product",
  "body_html": "<p>Description</p>",
  "vendor": "Acme",
  "status": "draft",
  "variants": [
    { "price": "19.99", "sku": "SKU001", "inventory_quantity": 10 }
  ]
}
```

### Upload products CSV
- **POST** `http://localhost:5000/api/products/upload-csv`  
- Body: **form-data**  
  - Key: `file` (type: File)  
  - Value: your `.csv` file  

**Required CSV headers:**  
`title`, `body_html`, `vendor`, `price`, `sku`, `inventory_quantity`

Example CSV:
```csv
title,body_html,vendor,price,sku,inventory_quantity
Widget A,<p>Nice widget</p>,Acme,9.99,WID-A,100
Widget B,<p>Another</p>,Acme,14.99,WID-B,50
```

### Create manual collection
- **POST** `http://localhost:5000/api/collections/create`  
- Body (raw JSON):
```json
{
  "title": "Summer 2024",
  "body_html": "<p>Summer collection</p>"
}
```

### Create automated collection
- **POST** `http://localhost:5000/api/collections/create-automated`  
- Body (raw JSON):
```json
{
  "title": "Under $20",
  "rules": [
    { "column": "variant_price", "relation": "less_than", "condition": "20" }
  ]
}
```

### Configure payment
- **POST** `http://localhost:5000/api/payments/configure`  
- Body (raw JSON):
```json
{
  "currency": "USD",
  "paymentGateway": { "name": "Mock Gateway" }
}
```

---

## Project Structure

```
server/
├── controllers/     # Store, collaborator, theme, product, collection, app, payment
├── routes/          # Express routers + express-validator
├── services/        # shopifyService.js, csvService.js
├── config/          # shopifyConfig.js
├── middleware/      # errorHandler.js, validateRequest.js
├── uploads/         # Temporary CSV uploads (cleaned after processing)
├── server.js        # Entry point
├── package.json
├── .env.example
└── README.md
```

---

## Security Notes

- All Shopify keys and secrets come from `.env`; never commit real values.
- Input is validated with express-validator on all POST routes.
- CSV is validated (required headers) and sanitized before creating products.
- Use try/catch and async/await throughout; errors go to centralized error handler.

---

## Theme Rule

**Never modify the live theme directly.**  
Use **Duplicate theme** first, then **Publish** or **Add section** on the duplicated theme.
