# AuraEngine — AI-Assisted Development Log

This document summarizes how AI assistance (Cursor) was used to build the Inventory API backend. Each section maps to a major feature and describes the prompts, debugging, and implementation support involved.

---

## 1. Project Setup

**What was built**

- Node.js + Express backend with `server.js` as the entry point
- `src/app.js` for Express configuration (CORS, JSON parsing, routes)
- Production folder structure: `config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `seed/`
- `.env` for `PORT` and `MONGO_URI`
- npm scripts: `start`, `dev` (nodemon), `seed`
- Health check: `GET /` → `{ "message": "Inventory API Running" }`

**AI assistance**

- Generated initial `server.js`, `.env`, and package dependencies (`express`, `dotenv`, `cors`)
- Refactored the monolithic server into `src/app.js` and modular folders
- Added `dev` script configuration and explained required npm packages
- Resolved PowerShell `&&` syntax issues when verifying the server from the terminal

---

## 2. MongoDB Connection

**What was built**

- `src/config/db.js` with async `connectDB()` using `mongoose.connect(process.env.MONGO_URI)`
- `server.js` starts the HTTP server only after a successful database connection
- Public DNS fallback (`8.8.8.8`, `1.1.1.1`) to fix `querySrv ECONNREFUSED` on some ISP networks

**AI assistance**

- Implemented `connectDB` and wired it into the startup flow
- Diagnosed MongoDB Atlas connection failures via terminal logs
- Updated `.env` with database name and standard connection options (`retryWrites`, `w=majority`)

---

## 3. Product Schema

**What was built**

- `src/models/Product.js` with Mongoose schema fields:
  - `productName`, `sku` (unique), `category`, `price`, `cost`, `stockQuantity`, `reorderLevel`, `lastUpdated`
- `timestamps: true` (`createdAt`, `updatedAt`)
- Indexes on `sku`, `category`, and `productName`

**AI assistance**

- Created the schema from field requirements with correct types, validation, and indexes
- Deferred MongoDB connection in the model until the connection module was ready

---

## 4. Seeder Script

**What was built**

- `src/seed/seedProducts.js` — generates **50,000** products using `@faker-js/faker`
- Categories: Electronics, Apparel, Furniture, Sports, Books
- Bulk insert in batches of 1,000 via `Product.insertMany()`
- Clears existing products before seeding (avoids duplicate SKU errors)
- npm script: `npm run seed`
- Closes the database connection on completion

**AI assistance**

- Implemented realistic per-category product names and unique SKU patterns
- Fixed `E11000 duplicate key` errors by adding `Product.deleteMany({})` before insert
- Verified seed completion and batch performance

---

## 5. Inventory API

**What was built**

- `GET /api/inventory` — list products with pagination metadata
- `POST /api/inventory` — create product
- `PUT /api/inventory/:id` — update product
- `src/controllers/inventoryController.js` and `src/routes/inventoryRoutes.js`
- Registered at `app.use("/api/inventory", inventoryRoutes)`

**AI assistance**

- Scaffolded controller/route pattern matching the health check structure
- Debugged `Cannot GET /api/inventory` caused by a stale Node process on port 5000
- Reordered route registration in `app.js` so inventory routes load before the main router

---

## 6. Pagination

**What was built**

- Query params: `page` (default `1`), `limit` (default `50`)
- MongoDB `skip()` and `limit()` with `countDocuments()` for accurate totals
- Response fields: `totalRecords`, `totalPages`, `currentPage`, `hasNextPage`, `count`, `data`
- Parallel queries via `Promise.all` and `.lean()` for read performance

**AI assistance**

- Upgraded the initial “first 50 products” endpoint to full server-side pagination
- Validated page/limit parsing and edge cases (empty collection, last page)

---

## 7. Search and Filtering

**What was built**

- **Search** (`search`) — case-insensitive regex on `productName` and `sku`
- **Category filter** (`category`) — exact match (e.g. `Electronics`)
- Regex special characters escaped for safe queries
- Filters combined with pagination in a single MongoDB query

**AI assistance**

- Added `buildFilter()` helper merging `$or` search and category conditions
- Ensured `countDocuments(filter)` uses the same filter as `find(filter)` for correct totals
- Tested combined queries such as `?search=laptop&category=Electronics&page=1&limit=50`

---

## 8. Sorting

**What was built**

- Query param: `sort` (e.g. `price`, `-price`, `stockQuantity`, `-stockQuantity`)
- Whitelisted sort fields to prevent injection
- Leading `-` for descending order
- Works together with search, category filter, and pagination

**AI assistance**

- Implemented `buildSort()` with field whitelist and direction parsing
- Verified sort order with sample API calls (ascending vs descending price)

---

## 9. Analytics Aggregation Pipeline

**What was built**

- `GET /api/analytics`
- `src/controllers/analyticsController.js` and `src/routes/analyticsRoutes.js`
- Single aggregation using `$facet` (one database round trip):
  - **totalSKUs** — document count
  - **totalInventoryValue** — `sum(price × stockQuantity)`
  - **outOfStockItems** — count where `stockQuantity === 0`
  - **categoryValuation** — `$group` by category with `totalValue`
  - **lowStockProducts** — `$sort` + `$limit: 10` lowest stock
- Uses `$group`, `$project`, `$sort`, `$limit` only (no in-memory aggregation)

**AI assistance**

- Designed the `$facet` pipeline for production efficiency
- Registered `/api/analytics` in `app.js` following the inventory route pattern

---

## 10. Joi Validation

**What was built**

- `src/middleware/validationMiddleware.js`
  - `inventorySchema` for create/update payloads
  - `validate(schema)` middleware returning **400** with `{ success: false, errors: [...] }`
- Business rules:
  - Price cannot be lower than cost
  - Stock quantity cannot be negative
- Category restricted to allowed values
- Applied to `POST /api/inventory` and `PUT /api/inventory/:id`
- Handles duplicate SKU (`11000`) and invalid MongoDB IDs

**AI assistance**

- Created reusable validation middleware separate from controllers
- Used Joi `.custom()` for cross-field rules with clear error messages
- Tested validation responses for business rule failures

---

## Project Structure (Reference)

```
AuraEngine/
├── server.js
├── .env
├── package.json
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

## Quick Start

```bash
npm install
npm run seed    # optional: populate 50,000 products
npm run dev     # http://localhost:5000
```
