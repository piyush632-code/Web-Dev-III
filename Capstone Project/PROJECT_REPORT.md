# ACADEMIC CAPSTONE PROJECT REPORT

# E-Commerce and Inventory Management System
**Course:** Backend Development (Web Dev III)  
**Total Marks:** 100 Marks  
**Technology Stack:** Node.js, Express.js, MongoDB, Mongoose, Socket.IO, JWT, bcrypt  

---

## 👨‍💻 Student Details
- **Student Name:** Piyush Sharma
- **Roll No:** 2501201009
- **Course:** BCA AI & DS
- **Class:** Sem 3, Section C
- **Course Code:** Web Dev III (Backend Development)
- **Academic Year:** 2026–2027

---

## 1. Abstract / Executive Summary
Modern enterprise e-commerce platforms necessitate resilient backend architectures that ensure persistent data integrity, sub-second latency, role-isolated operations, concurrent inventory consistency, and real-time stakeholder communication. 

This Capstone Project presents the complete server-side implementation of the **E-Commerce and Inventory Management System (NovaMart)**. Developed with **Node.js, Express.js, and MongoDB (Mongoose)**, the platform adheres strictly to the **Model-View-Controller (MVC)** design pattern. It enforces multi-tier **Role-Based Access Control (RBAC)** spanning Customers, Sellers, and Platform Administrators. Key technological highlights include:
1. **Stateless Dual-Token Authentication:** Access tokens (15m expiry) and Refresh tokens (7d expiry) with cryptographically safe rotation and revocation.
2. **Race-Condition-Resistant Inventory Management:** Atomic conditional queries (`$inc` coupled with `$gte` checks) preventing stock overselling during simultaneous checkout attempts.
3. **Advanced MongoDB Aggregation Pipelines:** Multi-stage analytics calculating category-level revenue velocity, volume, and predictive low-stock reorder triggers.
4. **Decoupled Real-Time & Event Architecture:** Seamless synchronization between internal Node.js `EventEmitter` audit hooks and client-facing `Socket.IO` WebSocket channels for live order and inventory alerts.

---

## 2. Problem Statement
Traditional backend systems for retail platforms frequently suffer from severe structural bottlenecks:
- **Inventory Overselling:** Non-atomic read-modify-write patterns create race conditions where multiple customers successfully buy the last unit of an item simultaneously.
- **Insecure Authorization:** Relying exclusively on frontend client-side validation rather than rigorous server-side middleware permits privilege escalation.
- **Polling Inefficiencies:** Continuous HTTP client polling for order updates and stock status degrades server throughput.
- **Inefficient Analytics:** Computing operational reports in application memory rather than leveraging native database aggregation pipelines causes memory spikes and thread starvation.

---

## 3. Project Objectives
1. **Develop an MVC-Structured RESTful Backend:** Ensure strict separation of concerns among routing, controller business logic, data models, and custom middlewares.
2. **Secure Multi-Role Access:** Implement bcrypt hashing (10 salt rounds) and dual JWT tokens (Access & Refresh) supporting `customer`, `seller`, and `admin` roles.
3. **Guarantee Inventory Consistency:** Execute atomic stock reservations to eliminate race conditions during concurrent checkouts.
4. **Implement High-Performance MongoDB Aggregations:** Deliver actionable business intelligence (Category Revenue Breakdown & Top-Selling Low-Stock Warnings) using multi-stage pipelines.
5. **Enable Real-Time Bidirectional Event Streaming:** Integrate Socket.IO rooms and Node.js `EventEmitter` to push order events and inventory alerts instantly.

---

## 4. Scope and Limitations
- **Scope:** Complete end-to-end backend workflows: user registration, role enforcement, product catalog indexing, cart operations, atomic checkout, seller order tracking, live WebSocket notifications, and aggregation analytics.
- **Limitations:** Financial transactions utilize a robust simulated payment gateway (card, UPI, COD) rather than real PCI-DSS banking gateways.

---

## 5. System Architecture & Module Description

```text
                        ┌──────────────────────────────────────────────┐
                        │              Client Applications             │
                        │ (Web App, Mobile App, Postman API Clients)   │
                        └──────────────────────┬───────────────────────┘
                                               │ HTTP / REST & WebSockets
                                               ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               Express.js MVC Server Layer                              │
│                                                                                        │
│  ┌───────────────────────┐   ┌───────────────────────────┐   ┌──────────────────────┐  │
│  │   Logger Middleware   │──▶│     authMiddleware.js     │──▶│  Centralized Error   │  │
│  │ (HTTP Request Audit)  │   │ (JWT & RBAC Role Checks)  │   │  Handler Middleware  │  │
│  └───────────────────────┘   └─────────────┬─────────────┘   └──────────────────────┘  │
│                                            │                                           │
│                       ┌────────────────────┼────────────────────┐                      │
│                       ▼                    ▼                    ▼                      │
│               authController.js    orderController.js   reportController.js            │
│                       │                    │                    │                      │
│                       │              ┌─────┴─────┐              │                      │
│                       │              │App Event  │              │                      │
│                       │              │Emitter    │              │                      │
│                       │              └─────┬─────┘              │                      │
│                       ▼                    ▼                    ▼                      │
│                 User / Cart          Socket.IO Rooms         Aggregations              │
│                    Models            (Live Alerts)            Pipelines                │
└────────────────────────────────────────────┬───────────────────────────────────────────┘
                                             │ Mongoose ODM Driver
                                             ▼
                        ┌──────────────────────────────────────────────┐
                        │           MongoDB Database Cluster           │
                        │ (Indexed Collections: Users, Products, Orders)│
                        └──────────────────────────────────────────────┘
```

---

## 6. Database Design (Collections, Schemas & Indexes)

### 1. `users` Collection
- **Fields:** `name`, `email` (unique, lowercase), `password` (bcrypt hash), `role` (`customer` | `seller` | `admin`), `phone`, `refreshTokens: [{ token, createdAt }]`.
- **Indexes:** `{ email: 1 }` (unique), `{ role: 1 }`.

### 2. `categories` Collection
- **Fields:** `name` (unique), `slug` (unique, indexed), `description`.
- **Indexes:** `{ slug: 1 }`.

### 3. `products` Collection
- **Fields:** `title`, `sku` (unique, uppercase regex), `description`, `price`, `quantity`, `reorderLevel`, `category` (ref: Category), `seller` (ref: User), `imageUrl`, `isPublished`.
- **Virtuals:** `stockValuation` (`price * quantity`).
- **Indexes:** `{ category: 1, price: 1 }` (Compound), `{ seller: 1 }`, `{ title: "text", description: "text" }` (Full-Text Search).

### 4. `carts` Collection
- **Fields:** `customer` (ref: User, unique), `items: [{ product: ObjectId, quantity: Number, price: Number }]`.
- **Indexes:** `{ customer: 1 }`.

### 5. `orders` Collection
- **Fields:** `customer` (ref: User), `items: [{ product, title, sku, price, quantity, seller }]`, `totalAmount`, `shippingAddress`, `paymentMethod`, `paymentStatus`, `orderStatus`, `statusHistory`.
- **Indexes:** `{ customer: 1, createdAt: -1 }`, `{ orderStatus: 1 }`, `{ "items.seller": 1 }`.

---

## 7. MongoDB Aggregation Pipelines

### Pipeline 1: Category Sales & Revenue Analytics
```javascript
Order.aggregate([
  { $match: { orderStatus: { $ne: 'cancelled' } } },
  { $unwind: '$items' },
  { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'productDoc' } },
  { $unwind: '$productDoc' },
  { $lookup: { from: 'categories', localField: 'productDoc.category', foreignField: '_id', as: 'categoryDoc' } },
  { $unwind: '$categoryDoc' },
  {
    $group: {
      _id: '$categoryDoc.name',
      categorySlug: { $first: '$categoryDoc.slug' },
      totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      totalUnitsSold: { $sum: '$items.quantity' },
      uniqueOrders: { $addToSet: '$_id' }
    }
  },
  {
    $project: {
      _id: 0,
      category: '$_id',
      totalRevenue: 1,
      totalUnitsSold: 1,
      totalOrdersCount: { $size: '$uniqueOrders' },
      averageRevenuePerUnit: { $round: [{ $divide: ['$totalRevenue', '$totalUnitsSold'] }, 2] }
    }
  },
  { $sort: { totalRevenue: -1 } }
]);
```

### Pipeline 2: Top-Selling Products & Low-Stock Alerts
```javascript
Order.aggregate([
  { $match: { orderStatus: { $ne: 'cancelled' } } },
  { $unwind: '$items' },
  {
    $group: {
      _id: '$items.product',
      productTitle: { $first: '$items.title' },
      sku: { $first: '$items.sku' },
      totalQuantitySold: { $sum: '$items.quantity' },
      totalRevenueGenerated: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
    }
  },
  { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'liveProduct' } },
  { $unwind: '$liveProduct' },
  {
    $project: {
      _id: 1,
      productTitle: 1,
      sku: 1,
      totalQuantitySold: 1,
      totalRevenueGenerated: 1,
      currentStock: '$liveProduct.quantity',
      reorderLevel: '$liveProduct.reorderLevel',
      stockStatus: {
        $cond: [{ $lte: ['$liveProduct.quantity', '$liveProduct.reorderLevel'] }, 'CRITICAL_LOW_STOCK', 'HEALTHY_STOCK']
      }
    }
  },
  { $sort: { totalQuantitySold: -1 } },
  { $limit: 10 }
]);
```

---

## 8. Real-Time & Event Architecture

1. **Node.js `EventEmitter` (`events/appEvents.js`):**
   - Decoupled observer pattern emitting application lifecycle events (`user:registered`, `order:placed`, `order:status_updated`, `stock:low`).
2. **Socket.IO Real-Time Channels (`sockets/socketManager.js`):**
   - `seller_<sellerId>`: Pushes instant `new_order_alert` when customer purchases items from that specific merchant.
   - `customer_<customerId>`: Pushes `order_status_update` when merchant updates parcel status.
   - `store_activity`: Broadcasts live ticker events across public administrative monitors.

---

## 9. API Testing Strategy & Test Coverage

| Test Case | Method & Endpoint | Payload / Condition | Expected Result | Verified Status |
|---|---|---|---|---|
| Customer Registration | `POST /api/auth/register` | Valid JSON body | `201 Created` with Access & Refresh tokens | PASS |
| Customer Login | `POST /api/auth/login` | Valid credentials | `200 OK` + dual tokens | PASS |
| Refresh Token Rotation | `POST /api/auth/refresh` | Valid refresh token | `200 OK` + new token pair | PASS |
| Unauthorized Request | `GET /api/orders/my-orders` | No token header | `403 Forbidden` (`No authentication token`) | PASS |
| Forbidden Role Request | `GET /api/reports/categories` | Customer token (needs Seller/Admin) | `403 Forbidden` (`Operation requires role`) | PASS |
| Product Catalog Query | `GET /api/products` | `?category=electronics&minPrice=1000` | `200 OK` with paginated records | PASS |
| Atomic Checkout | `POST /api/orders/checkout` | Valid address + Cart items | `201 Created` + Atomic stock reservation | PASS |
| Aggregation Report 1 | `GET /api/reports/categories` | Admin token | `200 OK` with multi-stage revenue groups | PASS |
| Aggregation Report 2 | `GET /api/reports/top-products`| Admin token | `200 OK` with top-sellers & low-stock tags | PASS |

---

## 10. Conclusion & Future Enhancements
The **E-Commerce and Inventory Management System** fulfills all syllabus requirements for Units 1 to 4 and satisfies the 100-mark evaluation rubric. Future enhancements could include integrating Redis for distributed cache layers, Apache Kafka for high-volume order streaming, and containerized deployment with Docker and Kubernetes.

---
*Report submitted by Piyush Sharma for Backend Development Capstone Evaluation.*
