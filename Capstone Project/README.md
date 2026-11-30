# E-Commerce and Inventory Management System (Capstone Project)
**Submitted by:** Piyush Sharma  
**Roll No:** 2501201009  
**Course:** BCA AI & DS  
**Class:** Sem 3, Section C  
**Project:** Backend Development (Web Dev III) | **Evaluation:** 100 Marks

---

## 📌 Project Summary

This repository contains the complete, production-grade backend application for the **E-Commerce and Inventory Management System (Megazon)**. The project covers all four syllabus units (Node.js Fundamentals, Express.js MVC, MongoDB & Mongoose ODM with Aggregations, and Security with WebSockets/Socket.IO).

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a local `.env` file from `.env.example`, then replace both JWT secret placeholders with unique random values. Do not commit `.env`.
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_capstone_db
JWT_ACCESS_SECRET=replace_with_a_unique_access_secret
JWT_REFRESH_SECRET=replace_with_a_different_refresh_secret
ACCESS_TOKEN_EXPIRE=15m
REFRESH_TOKEN_EXPIRE=7d
```
*(Zero-Setup Guarantee: If local MongoDB is not running, the application automatically launches an embedded in-memory MongoDB instance with pre-seeded data).*

### 3. Start the Application
```bash
# Start server
npm start

# Or with automatic live reload
npm run dev
```

### 4. Interactive Web Demonstration
Open **`http://localhost:5000`** in your web browser to access the complete interactive interface:
- **Product Catalog:** Category filtering, search bar, stock counters.
- **Cart & Atomic Checkout:** Add items, modify quantities, and place orders.
- **Seller Real-Time Portal:** Watch live Socket.IO push alerts trigger instantly when orders are placed.
- **Aggregation Analytics:** Interactive tables and KPIs rendered from multi-stage aggregation queries.
- **RBAC & Token Tester:** Test access token rotation and role authorization.

---

## 🔑 Demo User Credentials (Role-Based Access Control)

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@ecommerce.com` | `admin123` | Full access: View aggregation reports, manage categories, oversee all orders. |
| **Merchant / Seller** | `techseller@ecommerce.com` | `seller123` | Manage own products, view seller-specific orders, receive live order notifications. |
| **Customer** | `piyush@student.com` | `customer123` | Browse catalog, manage shopping cart, place orders, track order history. |

---

## 📡 REST API Reference

### 🔐 1. Authentication (`/api/auth`)
- `POST /api/auth/register` — Register customer or seller.
- `POST /api/auth/login` — Returns Access Token (15m) + Refresh Token (7d).
- `POST /api/auth/refresh` — Token rotation (returns new access and refresh tokens).
- `POST /api/auth/logout` — Revokes refresh token.
- `GET /api/auth/me` — Protected profile lookup.

### 🛍️ 2. Products & Catalog (`/api/products`)
- `GET /api/products` — Filter by `category`, `search`, `minPrice`, `maxPrice`, `inStock`, with sorting and pagination.
- `GET /api/products/:id` — Single product details with seller and category populated.
- `POST /api/products` — Create product listing *(Seller or Admin only)*.
- `PUT /api/products/:id` — Update listing *(Product Owner or Admin)*.
- `DELETE /api/products/:id` — Delete listing *(Product Owner or Admin)*.

### 🛒 3. Shopping Cart (`/api/cart`)
- `GET /api/cart` — Fetch customer cart with server-side recalculated subtotals.
- `POST /api/cart/add` — Add product and quantity.
- `PUT /api/cart/update` — Update item quantity.
- `DELETE /api/cart/item/:productId` — Remove specific item.
- `DELETE /api/cart/clear` — Empty cart.

### 📋 4. Orders & Atomic Checkout (`/api/orders`)
- `POST /api/orders/checkout` — **Atomic Checkout:** Decrements product inventory using conditional `$inc` and `$gte` checks, creates order, clears cart, and pushes real-time socket alerts to sellers.
- `GET /api/orders/my-orders` — Customer order history.
- `GET /api/orders/seller/all` — Orders containing seller's items.
- `PATCH /api/orders/:id/status` — Update order status (`placed` -> `processing` -> `shipped` -> `delivered` -> `cancelled`). Restores inventory if cancelled.

### 📊 5. MongoDB Aggregations (`/api/reports`)
- `GET /api/reports/categories` — Multi-stage aggregation: Sales, revenue, volume, and average price grouped by category.
- `GET /api/reports/top-products` — Multi-stage aggregation: Top 10 selling products combined with live inventory and low-stock indicators.
- `GET /api/reports/executive` — Executive summary of gross sales, order fulfillment rates, and low-stock items.

---

## 💬 Real-Time Architecture (Socket.IO & EventEmitter)

1. **Socket.IO:**
   - **Seller Channel (`seller_<sellerId>`):** Pushes instant notifications when an order containing their product is purchased.
   - **Customer Channel (`customer_<customerId>`):** Pushes live updates when an order transitions between statuses.
   - **Store Activity Channel (`store_activity`):** Broadcasts public store purchases and low-stock warnings to administrative monitors.
2. **Node.js `EventEmitter` (`events/appEvents.js`):**
   - Decoupled internal event publishing on `order:placed`, `stock:low`, `order:status_updated`, and `user:registered`.

---

## 🎯 Viva Q&A Guide (For Evaluator Questions)

### Q1: How do you prevent stock overselling during simultaneous checkouts?
> **Answer:** In `controllers/orderController.js`, we use MongoDB's atomic find-and-modify operation:
> ```javascript
> Product.findOneAndUpdate(
>   { _id: item.product._id, quantity: { $gte: item.quantity } },
>   { $inc: { quantity: -item.quantity } },
>   { new: true }
> );
> ```
> Because MongoDB operations on a single document are atomic, if two customers attempt to buy the last unit at the exact same millisecond, the first query succeeds and decrements stock to 0, while the second query finds that `quantity: { $gte: 1 }` is no longer true, returning `null` and safely rejecting the second checkout without overselling.

### Q2: How does your JWT refresh token system work?
> **Answer:** We issue two tokens on login: a short-lived **Access Token** (15 minutes) for API requests and a long-lived **Refresh Token** (7 days) stored in the database. When the access token expires, the client calls `POST /api/auth/refresh` with the refresh token. We verify the refresh token against the secret and check that it exists in the user's database record. We then perform token rotation: revoking the old refresh token and issuing a brand new access and refresh token pair.

### Q3: Explain the execution flow of a typical API request.
> **Answer:** The flow strictly follows MVC:
> **Client Request** ➡️ **Route** (`routes/orderRoutes.js`) ➡️ **Auth Middleware** (`verifyToken` & `authorizeRoles`) ➡️ **Controller** (`orderController.js`) ➡️ **Model** (`models/Order.js`) ➡️ **MongoDB Engine** ➡️ **Event Emitter / Socket.IO Alert** ➡️ **Consistent JSON Response**.

---
*Created by Piyush Sharma for Backend Development Capstone Evaluation.*
