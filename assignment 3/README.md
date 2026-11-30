# Web Dev III - Assignment 3 (Unit 3)

**Submitted by:** Piyush Sharma  
**Roll No:** 2501201009  
**Course:** BCA AI & DS  
**Class:** Sem 3, Section C

---

## 📌 Project Overview

This project is a RESTful backend built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** for an inventory and warehouse management system. It provides persistent storage, schema design with validation, query-string based filtering, sorting, pagination, stock adjustment operations, and MongoDB aggregation pipelines.

---

## 🛠️ Technology Stack & Requirements

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database & ODM:** MongoDB, Mongoose
- **Configuration:** dotenv
- **Fallback / Self-contained:** mongodb-memory-server (allows instant zero-setup execution if local MongoDB service is not started)

---

## 📂 Project Structure

```text
inventory-management-system/
│
├── controllers/
│   └── productController.js      # CRUD, filtering, pagination, atomic stock & aggregation
├── middleware/
│   └── errorHandler.js           # Centralized error handler (CastError, ValidationError, 11000)
├── models/
│   └── Product.js                # Mongoose schema, field validations & stockValue virtual
├── public/
│   ├── index.html                # Interactive Dashboard UI & endpoint tester
│   └── style.css                 # Clean modern styling
├── routes/
│   └── productRoutes.js          # REST API route definitions
├── .env                          # Environment variables
├── .env.example                  # Example environment config
├── package.json                  # Dependencies and execution scripts
├── postman_collection.json       # Ready-to-import Postman collection
├── seed.js                       # Database seeder with sample products
├── server.js                     # Server entrypoint and database connection logic
└── README.md                     # Comprehensive documentation
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (.env)
The `.env` file is already created:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/inventory_db
```
*(Note: If local MongoDB is not running on your computer, the application automatically launches an embedded in-memory MongoDB instance with seeded products so it works out of the box without any setup!)*

### 3. Run the Application
```bash
# Start server
npm start

# Or start in development mode with live watch:
npm run dev
```

### 4. Optional: Re-seed Database
```bash
npm run seed
```

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/products` | Create a new product (Schema validation) |
| `GET` | `/api/products` | Get products (Pagination, filtering & sorting) |
| `GET` | `/api/products/:id` | Get single product by ID |
| `PUT` | `/api/products/:id` | Update product details |
| `PATCH` | `/api/products/:id/stock` | Atomic stock adjustment (`{ "change": 10 }` or `{ "change": -3 }`) |
| `DELETE` | `/api/products/:id` | Delete product by ID |
| `GET` | `/api/products/low-stock` | Low-stock alert report (`quantity <= reorderLevel`) |
| `GET` | `/api/products/summary` | Category-wise aggregation summary |

---

### 🔍 Query Parameters for `GET /api/products`

- `page`: Page number (default: `1`)
- `limit`: Number of items per page (default: `10`)
- `category`: Exact match filter (e.g. `Furniture`, `Electronics`)
- `supplier`: Substring filter (e.g. `IKEA`)
- `search`: Search product names (e.g. `Table`)
- `minPrice` & `maxPrice`: Price range filters
- `inStock`: Filter `true` or `false`
- `sort`: Comma-separated fields (e.g. `price,-quantity`)

---

## 📋 Sample Request & Response Payloads

### 1. Create Product (`POST /api/products`)
**Request Body:**
```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens"
}
```
**Response (201 Created):**
```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens",
  "_id": "6a547727f6123427d6e61d7c",
  "createdAt": "2026-07-13T05:27:03.054Z",
  "updatedAt": "2026-07-13T05:27:03.054Z",
  "__v": 0,
  "stockValue": 4800,
  "id": "6a547727f6123427d6e61d7c"
}
```

---

### 2. Stock Adjustment (`PATCH /api/products/:id/stock`)
**Request Body:**
```json
{
  "change": 10
}
```
**Response (200 OK):**
```json
{
  "message": "Stock updated",
  "product": {
    "_id": "6a54767af6123427d6e61d76",
    "name": "Study Table",
    "sku": "FURN-TB-812",
    "category": "Furniture",
    "price": 3999,
    "quantity": 12,
    "reorderLevel": 4,
    "supplier": "IKEA India",
    "createdAt": "2026-07-13T05:24:10.351Z",
    "updatedAt": "2026-07-13T05:35:24.419Z",
    "__v": 0,
    "stockValue": 47988,
    "id": "6a54767af6123427d6e61d76"
  }
}
```

---

### 3. Low-Stock Alert Report (`GET /api/products/low-stock`)
**Response (200 OK):**
```json
{
  "count": 4,
  "lowStockItems": [
    {
      "_id": "6a54767af6123427d6e61d76",
      "name": "Study Table",
      "sku": "FURN-TB-812",
      "category": "Furniture",
      "price": 3999,
      "quantity": 2,
      "reorderLevel": 4,
      "supplier": "IKEA India",
      "createdAt": "2026-07-13T05:24:10.351Z",
      "updatedAt": "2026-07-13T05:24:10.351Z",
      "__v": 0,
      "stockValue": 7998,
      "id": "6a54767af6123427d6e61d76"
    }
  ]
}
```

---

### 4. Category-Wise Aggregation Summary (`GET /api/products/summary`)
**Response (200 OK):**
```json
{
  "categories": 5,
  "summary": [
    {
      "_id": "Electronics",
      "totalItems": 4,
      "totalQuantity": 96,
      "totalStockValue": 343904,
      "avgPrice": 5636.5
    },
    {
      "_id": "Apparel",
      "totalItems": 2,
      "totalQuantity": 78,
      "totalStockValue": 75522,
      "avgPrice": 1399
    }
  ]
}
```

---

## 🎯 Concepts Demonstrated

1. **Mongoose Schema & Validation:**
   - Field types, `required`, `trim`, `min`, `minlength`, `maxlength`.
   - Regular expression pattern match on `sku` (`/^[A-Z0-9-]+$/`).
   - Custom integer validation on `quantity`.
   - Virtual field `stockValue` (`price * quantity`).
2. **RESTful Architecture:**
   - Clean route separation and controllers.
   - Distinct HTTP status codes (`200`, `201`, `400`, `404`, `409`).
3. **Safe Stock Adjustment:**
   - Atomic `$inc` with `$gte` check to avoid race conditions and negative inventory.
4. **MongoDB Aggregation Framework:**
   - Multi-stage pipeline (`$group` and `$sort`) calculating sums, averages, and group counts.
5. **Centralized Error Handling:**
   - Custom error wrapper catching all unhandled rejections.
   - Formatting Mongoose `ValidationError`, `CastError`, and duplicate key code `11000`.

---
*Submitted by Piyush Sharma (2501201009), BCA AI & DS, Sem 3, Section C, for Web Dev III - Assignment 3 (Unit 3).*
