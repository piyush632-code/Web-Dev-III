require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const productRoutes = require('./routes/productRoutes');
const { notFoundRoute, errorHandler } = require('./middleware/errorHandler');
const Product = require('./models/Product');

const app = express();

// Body Parser Middleware
app.use(express.json());

// Serve static frontend UI (interactive testing dashboard)
app.use(express.static(path.join(__dirname, 'public')));

// REST API Routes
app.use('/api/products', productRoutes);

// Error Handling Middlewares
app.use(notFoundRoute);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Seed dataset to populate if database is newly initialized
const initialProducts = [
  { name: 'Study Table', sku: 'FURN-TB-812', category: 'Furniture', price: 3999, quantity: 2, reorderLevel: 4, supplier: 'IKEA India' },
  { name: 'Office Chair', sku: 'FURN-CH-101', category: 'Furniture', price: 5499, quantity: 15, reorderLevel: 5, supplier: 'IKEA India' },
  { name: 'Bookshelf 4-Tier', sku: 'FURN-BS-401', category: 'Furniture', price: 4999, quantity: 1, reorderLevel: 3, supplier: 'IKEA India' },
  { name: 'Laptop 15"', sku: 'ELEC-LP-001', category: 'Electronics', price: 55000, quantity: 5, reorderLevel: 3, supplier: 'Dell' },
  { name: 'Wireless Mouse', sku: 'ELEC-MS-002', category: 'Electronics', price: 799, quantity: 3, reorderLevel: 10, supplier: 'Logitech' },
  { name: 'Mechanical Keyboard', sku: 'ELEC-KB-204', category: 'Electronics', price: 3499, quantity: 12, reorderLevel: 5, supplier: 'Keychron' },
  { name: 'Noise-Canceling Headphones', sku: 'ELEC-HP-305', category: 'Electronics', price: 8999, quantity: 4, reorderLevel: 8, supplier: 'Sony' },
  { name: 'Gel Pen Pack of 15', sku: 'STNY-PN-713', category: 'Stationery', price: 120, quantity: 40, reorderLevel: 20, supplier: 'Cello Pens' },
  { name: 'Notebook A5', sku: 'STNY-NB-404', category: 'Stationery', price: 80, quantity: 8, reorderLevel: 15, supplier: 'Classmate' },
  { name: 'T-Shirt', sku: 'APRL-TS-010', category: 'Apparel', price: 599, quantity: 50, reorderLevel: 15, supplier: 'Allen Solly' },
  { name: 'Jeans', sku: 'APRL-JN-011', category: 'Apparel', price: 2199, quantity: 28, reorderLevel: 10, supplier: 'Levis' },
  { name: 'Ceramic Coffee Mug', sku: 'HOME-MG-001', category: 'Home & Kitchen', price: 249, quantity: 35, reorderLevel: 10, supplier: 'ClayCraft' },
];

async function seedIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(initialProducts);
    console.log(`📦 Seeded database with ${initialProducts.length} default products.`);
  }
}

async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inventory_db';

  // 1. First attempt connecting to local or cloud MongoDB
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
    console.log('✅ Connected to MongoDB instance.');
    await seedIfEmpty();
    return;
  } catch (err) {
    console.log('ℹ️  Local MongoDB instance not active. Starting embedded in-memory MongoDB...');
  }

  // 2. Fallback to embedded mongodb-memory-server
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create({
      instance: { dbName: 'inventory_db' },
    });
    const inMemoryUri = mongoServer.getUri();
    await mongoose.connect(inMemoryUri);
    console.log('✅ Connected to built-in in-memory MongoDB.');
    await seedIfEmpty();
  } catch (memErr) {
    console.error('❌ Could not start in-memory MongoDB:', memErr.message);
    throw memErr;
  }
}

connectDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n=============================================================`);
      console.log(`🚀 Inventory and Data Management System`);
      console.log(`👤 Submitted by: Piyush Sharma`);
      console.log(`🎓 Roll No: 2501201009 | BCA AI & DS | Sem 3, Section C`);
      console.log(`📚 Web Dev III - Assignment 3 (Unit 3)`);
      console.log(`=============================================================`);
      console.log(`🌐 Web Dashboard:         http://localhost:${PORT}`);
      console.log(`📦 Products API:          http://localhost:${PORT}/api/products`);
      console.log(`⚠️  Low-Stock Alert:       http://localhost:${PORT}/api/products/low-stock`);
      console.log(`📊 Category Aggregation:  http://localhost:${PORT}/api/products/summary`);
      console.log(`=============================================================\n`);
    });
  })
  .catch((err) => {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  });
