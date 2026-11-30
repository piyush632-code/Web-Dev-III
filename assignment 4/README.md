# i7Lab 4: Secure Connect and Communication Platform
**Submitted by:** Piyush Sharma  
**Roll No:** 2501201009  
**Course:** BCA AI & DS  
**Class:** Sem 3, Section C  
**Unit Covered:** Unit – 4 | **Marks:** 2.5  

---

## 📌 Project Overview

The **Secure Connect and Communication Platform** is a secure server-side application built using **Node.js, Express, JWT, bcrypt, MongoDB (Mongoose), and Socket.IO**. It implements complete user authentication, role-based access control (RBAC), a protected CRUD Notes API, real-time bidirectional room chat, and event-driven logging using Node.js `EventEmitter`.

---

## 🛠️ Technology Stack & Dependencies

- **Node.js & Express.js:** Server runtime, REST routing, and middleware.
- **JWT (`jsonwebtoken`):** Stateless session tokens.
- **bcrypt (`bcryptjs`):** Secure password hashing with salts.
- **Socket.IO:** Real-time event-driven chat communication.
- **Node.js `EventEmitter`:** Decoupled event logging for user registration, login, note changes, and chat.
- **MongoDB & Mongoose:** Persistent data storage (with zero-config `mongodb-memory-server` fallback).
- **dotenv:** Environment configuration.

---

## 📂 Project Structure

```text
secure-connect-platform/
│
├── controllers/
│   ├── authController.js         # Signup & Login (JWT generation & bcrypt comparison)
│   ├── notesController.js        # Protected CRUD Notes API
│   └── adminController.js        # RBAC protected admin endpoints
├── events/
│   └── appEvents.js              # Node.js EventEmitter for event-driven architecture
├── middleware/
│   └── authMiddleware.js         # verifyToken (403/401) & authorizeRoles (RBAC)
├── models/
│   ├── User.js                   # Mongoose User schema with pre-save bcrypt hash
│   └── Note.js                   # Mongoose Note schema linked to User owner
├── public/
│   ├── index.html                # Interactive Dashboard, Notes Manager & Socket.IO Chat
│   └── style.css                 # Clean modern styling
├── routes/
│   ├── authRoutes.js             # /api/auth routes
│   ├── notesRoutes.js            # /api/notes routes (Protected)
│   └── adminRoutes.js            # /api/admin routes (RBAC Protected)
├── .env                          # Environment variables
├── .env.example                  # Example environment config
├── package.json                  # Dependencies & scripts
├── postman_collection.json       # Ready-to-import Postman collection
├── seed.js                       # Database seeder with demo users & notes
├── server.js                     # HTTP & Socket.IO server initialization
└── README.md                     # Full documentation
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables (.env)
Create a `.env` file in the project root using `.env.example` as a template:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/secure_platform_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=24h
```
*(If local MongoDB is not running, the application automatically starts an embedded in-memory MongoDB instance with seeded demo data so you can test immediately with zero manual configuration!)*

### 3. Run the Server
```bash
# Start standard server
npm start

# Or with live watch
npm run dev
```

---

## 📡 REST API Reference

### 1. Authentication Endpoints

#### `POST /api/auth/signup`
**Request Body:**
```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "123456"
}
```
**Response (201 Created):**
```json
{
  "message": "User registered",
  "id": "f7cbca9b1af2a98e4bf03131",
  "username": "victor",
  "email": "victor@example.com"
}
```

#### `POST /api/auth/login`
**Request Body:**
```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```
**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 2. Protected Notes Endpoints (Requires JWT)

#### `GET /api/notes` without Token
**Response (403 Forbidden):**
```json
{
  "message": "No token provided"
}
```

#### `POST /api/notes` (With `Authorization: Bearer <token>`)
**Request Body:**
```json
{
  "title": "My First Note",
  "content": "This is my first note of web dev -III"
}
```
**Response (201 Created):**
```json
{
  "_id": "b58b58fcc962dd6f6adebd3b",
  "title": "My First Note",
  "content": "This is my first note of web dev -III",
  "owner": "f7cbca9b1af2a98e4bf03131",
  "createdAt": "2026-07-10T10:02:50.134Z",
  "updatedAt": "2026-07-10T10:02:50.134Z"
}
```

#### `GET /api/notes` (With `Authorization: Bearer <token>`)
**Response (200 OK):**
```json
[
  {
    "_id": "b58b58fcc962dd6f6adebd3b",
    "title": "My First Note",
    "content": "This is my first note of web dev -III",
    "owner": "f7cbca9b1af2a98e4bf03131",
    "createdAt": "2026-07-10T10:02:50.134Z",
    "updatedAt": "2026-07-10T10:02:50.134Z"
  }
]
```

---

## 💬 Real-Time Chat (Socket.IO)

The platform supports real-time chat with rooms (default room: `general`).

### Server Log Output (Matches Fig 3 from Lab 4):
```text
$ node server.js
[server] listening on http://localhost:5000
User connected: sK92_xT31Qp
sK92_xT31Qp joined room general
User connected: pL04_vB88Rk
pL04_vB88Rk joined room general

[general] Aditi: Hey team, backend is ready 🚀
[general] Rohan: Testing chat now...
[general] Aditi: Messages arriving in real time ⚡
```

### Socket Events:
- `join_room` (`{ room, username }`): Joins a specific chat room.
- `send_message` (`{ room, sender, message }`): Broadcasts message to all users in the room and logs to server console.
- `receive_message`: Delivered to clients in the room.

---

## 📢 Event-Driven Architecture (`EventEmitter`)

All major actions emit events through `events/appEvents.js`:
- `user:signup`: Emitted when new user registers.
- `user:login`: Emitted when user logs in successfully.
- `note:created`: Emitted when note is persisted.
- `chat:message`: Emitted when a socket message is broadcast.

---

## 🧪 Postman & Web UI Testing

1. **Web Dashboard:** Open `http://localhost:5000` to test auth, create notes, and test live chat.
2. **Postman:** Import [postman_collection.json](file:///C:/Users/piyus_on4gw3c/.gemini/antigravity/scratch/secure-connect-platform/postman_collection.json) to execute requests matching the assignment screenshots.

---
*Created by Piyush Sharma for Web Dev III Unit 4 Lab 4 Practical.*
