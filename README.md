# Aura Enterprise Engine — Backend

A production-oriented **Inventory Management API** built with Node.js, Express, and MongoDB. It supports large-scale product catalogs, server-side pagination, search and filtering, analytics via aggregation pipelines, and Joi-backed request validation.

---

## Project Overview

Aura Enterprise Engine Backend powers inventory operations for enterprise product data. The API is designed to handle **50,000+ SKUs** with efficient MongoDB queries, modular architecture, and clear separation of concerns (routes, controllers, models, middleware).

The server connects to **MongoDB Atlas** (or any MongoDB instance), exposes REST endpoints for inventory CRUD and analytics, and includes a faker-based seeder for development and demos.

---

## Features

- RESTful inventory API with **GET**, **POST**, and **PUT**
- **Server-side pagination** (`page`, `limit`)
- **Search** on `productName` and `sku` (case-insensitive regex)
- **Category filtering** and **sorting** (`price`, `stockQuantity`, ascending/descending)
- **Analytics dashboard data** via MongoDB aggregation (`$facet`, `$group`, `$sort`, `$limit`)
- **Joi validation** with business rules (price vs cost, non-negative stock)
- Bulk **seeder** for 50,000 realistic products
- Modular folder structure (`src/config`, `controllers`, `routes`, `middleware`, `models`, `seed`)
- Environment-based configuration with `dotenv`
- CORS enabled for frontend integration

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| [Node.js](https://nodejs.org/) | Runtime |
| [Express 5](https://expressjs.com/) | HTTP server & routing |
| [MongoDB](https://www.mongodb.com/) | Database |
| [Mongoose](https://mongoosejs.com/) | ODM & schemas |
| [Joi](https://joi.dev/) | Request validation |
| [@faker-js/faker](https://fakerjs.dev/) | Seed data generation |
| [dotenv](https://github.com/motdotla/dotenv) | Environment variables |
| [cors](https://github.com/expressjs/cors) | Cross-origin requests |
| [nodemon](https://nodemon.io/) | Development auto-reload |

---

## Installation

### Prerequisites

- **Node.js** v18+ (v20+ recommended)
- **npm** or **yarn**
- **MongoDB** instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd AuraEngine
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables** (see below)

4. **Seed the database** (optional, recommended for demos)

   ```bash
   npm run seed
   ```

5. **Start the server**

   ```bash
   # Development (with auto-reload)
   npm run dev

   # Production
   npm start
   ```

6. **Verify the API**

   Open [http://localhost:5000](http://localhost:5000) — you should see:

   ```json
   { "message": "Inventory API Running" }
   ```

---

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/auraengine?retryWrites=true&w=majority
```

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | HTTP server port | `5000` |
| `MONGO_URI` | MongoDB connection string | Required |

> **Security:** Never commit `.env` to version control. Use your platform’s secret manager in production.

---

## API Endpoints

Base URL: `http://localhost:5000`

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | API status |

**Response**

```json
{ "message": "Inventory API Running" }
```

---

### Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/inventory` | List products (paginated, searchable, filterable, sortable) |
| `POST` | `/api/inventory` | Create a product |
| `PUT` | `/api/inventory/:id` | Update a product by MongoDB `_id` |

#### `GET /api/inventory` — Query Parameters

| Param | Default | Description |
|-------|---------|-------------|
| `page` | `1` | Page number |
| `limit` | `50` | Items per page |
| `search` | — | Search `productName` or `sku` (case-insensitive) |
| `category` | — | Filter by category (exact match) |
| `sort` | — | `price`, `-price`, `stockQuantity`, `-stockQuantity` |

**Example**

```http
GET /api/inventory?search=laptop&category=Electronics&page=1&limit=50&sort=-price
```

**Response**

```json
{
  "success": true,
  "totalRecords": 1227,
  "totalPages": 25,
  "currentPage": 1,
  "hasNextPage": true,
  "count": 50,
  "data": []
}
```

#### `POST /api/inventory` — Request Body

```json
{
  "productName": "Pro Laptop",
  "sku": "SKU-ELE-00000001",
  "category": "Electronics",
  "price": 999.99,
  "cost": 600,
  "stockQuantity": 25,
  "reorderLevel": 10
}
```

**Success:** `201 Created`

```json
{
  "success": true,
  "data": { }
}
```

#### `PUT /api/inventory/:id` — Request Body

Same fields as `POST`. Updates the product and sets `lastUpdated`.

**Success:** `200 OK`  
**Not found:** `404` — `{ "success": false, "message": "Product not found" }`

---

## Seeder Usage

Populate the database with **50,000** sample products across five categories.

```bash
npm run seed
```

| Detail | Value |
|--------|--------|
| Script | `src/seed/seedProducts.js` |
| Categories | Electronics, Apparel, Furniture, Sports, Books |
| Batch size | 1,000 documents per `insertMany` |
| Behavior | Clears existing products before insert |

**Expected output**

```
MongoDB Connected Successfully
Cleared existing products
50000 Products Inserted Successfully
```

> Re-running the seeder replaces all products. Use only in development or when resetting demo data.

---

## Analytics Route

### `GET /api/analytics`

Returns inventory metrics computed entirely in MongoDB using a single **aggregation pipeline** (`$facet`) — no in-memory calculation over the full dataset.

**Response**

```json
{
  "success": true,
  "totalSKUs": 50000,
  "totalInventoryValue": 6250000000,
  "outOfStockItems": 100,
  "categoryValuation": [
    {
      "category": "Electronics",
      "totalValue": 1234567890
    }
  ],
  "lowStockProducts": []
}
```

| Field | Description |
|-------|-------------|
| `totalSKUs` | Total number of products |
| `totalInventoryValue` | Sum of `price × stockQuantity` |
| `outOfStockItems` | Products with `stockQuantity === 0` |
| `categoryValuation` | Per-category inventory value |
| `lowStockProducts` | Top 10 products with lowest `stockQuantity` |

**Inventory value formula:** `price × stockQuantity` per SKU.

---

## Validation Rules

Validation is handled by **Joi** in `src/middleware/validationMiddleware.js` and applied to `POST` and `PUT` inventory routes.

### Required Fields

| Field | Type | Notes |
|-------|------|--------|
| `productName` | string | Non-empty |
| `sku` | string | Unique |
| `category` | string | See allowed values below |
| `price` | number | |
| `cost` | number | |
| `stockQuantity` | integer | ≥ 0 |
| `reorderLevel` | number | |

### Allowed Categories

- `Electronics`
- `Apparel`
- `Furniture`
- `Sports`
- `Books`

### Business Rules

| Rule | Error Message | HTTP Status |
|------|---------------|-------------|
| `price` must be ≥ `cost` | Price cannot be lower than cost | `400` |
| `stockQuantity` must be ≥ 0 | Stock quantity cannot be negative | `400` |
| Duplicate `sku` | SKU already exists | `400` |
| Invalid MongoDB `_id` | Invalid product ID | `400` |

**Validation error response**

```json
{
  "success": false,
  "errors": ["Price cannot be lower than cost"]
}
```

---

## Deployment Instructions

### 1. Prepare production environment

- Set `NODE_ENV=production`
- Provide `MONGO_URI` and `PORT` via hosting secrets (Render, Railway, AWS, Azure, etc.)
- Whitelist deployment server IPs in **MongoDB Atlas → Network Access**

### 2. Build & run

```bash
npm install --production
npm start
```

The process runs `node server.js`, connects to MongoDB, then listens on `PORT`.

### 3. Process manager (recommended)

Use **PM2** for zero-downtime restarts:

```bash
npm install -g pm2
pm2 start server.js --name aura-engine
pm2 save
pm2 startup
```

### 4. Reverse proxy

Place **Nginx** or a cloud load balancer in front of the app:

- Terminate SSL (HTTPS)
- Proxy to `http://127.0.0.1:5000`

### 5. Health checks

Monitor `GET /` for uptime. Use `GET /api/analytics` or `GET /api/inventory?limit=1` for deeper DB connectivity checks.

### 6. Production checklist

- [ ] Strong MongoDB credentials and least-privilege DB user
- [ ] `.env` excluded from git; secrets in vault
- [ ] CORS restricted to known frontend origins
- [ ] Rate limiting & logging (optional enhancements)
- [ ] Run seeder only in non-production environments

---

## Project Structure

```
AuraEngine/
├── server.js                 # Entry point
├── .env                      # Environment variables (not committed)
├── package.json
├── README.md
├── Prompts.md                # AI-assisted development log
└── src/
    ├── app.js
    ├── config/
    │   ├── index.js
    │   └── db.js
    ├── models/
    │   └── Product.js
    ├── controllers/
    │   ├── health.controller.js
    │   ├── inventoryController.js
    │   └── analyticsController.js
    ├── routes/
    │   ├── index.js
    │   ├── inventoryRoutes.js
    │   └── analyticsRoutes.js
    ├── middleware/
    │   └── validationMiddleware.js
    └── seed/
        └── seedProducts.js
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon |
| `npm start` | Start production server |
| `npm run seed` | Seed 50,000 products |

---

## License

ISC

---

## Author

Aura Enterprise Engine — Inventory API Backend
