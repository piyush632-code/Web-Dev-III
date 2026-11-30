require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { initSocket } = require('./sockets/socketManager');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const seedData = require('./seed');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  },
});
initSocket(io);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reports', reportRoutes);

// Fallback 404 & Global Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB(async () => {
    const User = require('./models/User');
    const count = await User.countDocuments();
    if (count === 0) {
      console.log('📦 Database is empty. Seeding initial capstone dataset...');
      await seedData();
    }
  });

  server.listen(PORT, () => {
    console.log(`\n================================================================`);
    console.log(`🌟 E-Commerce & Inventory Management System (Capstone Project)`);
    console.log(`👤 Student: Piyush Sharma | Subject: Backend Development`);
    console.log(`🏆 100 Marks Capstone Project Implementation`);
    console.log(`================================================================`);
    console.log(`🌐 Web App & Interactive Shop:   http://localhost:${PORT}`);
    console.log(`🔐 Authentication & Tokens:      http://localhost:${PORT}/api/auth`);
    console.log(`📦 Catalog & Products API:       http://localhost:${PORT}/api/products`);
    console.log(`🛒 Shopping Cart API:            http://localhost:${PORT}/api/cart`);
    console.log(`📋 Orders & Atomic Checkout:     http://localhost:${PORT}/api/orders`);
    console.log(`📊 MongoDB Aggregation Reports:  http://localhost:${PORT}/api/reports/categories`);
    console.log(`💬 Socket.IO Status:             Active & Listening`);
    console.log(`================================================================\n`);
  });
}

start().catch((err) => {
  console.error('Fatal Server Error:', err);
  process.exit(1);
});
