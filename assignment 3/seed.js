require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const seedData = [
  {
    name: 'Study Table',
    sku: 'FURN-TB-812',
    category: 'Furniture',
    price: 3999,
    quantity: 2,
    reorderLevel: 4,
    supplier: 'IKEA India',
  },
  {
    name: 'Office Chair',
    sku: 'FURN-CH-101',
    category: 'Furniture',
    price: 5499,
    quantity: 15,
    reorderLevel: 5,
    supplier: 'IKEA India',
  },
  {
    name: 'Bookshelf 4-Tier',
    sku: 'FURN-BS-401',
    category: 'Furniture',
    price: 4999,
    quantity: 1,
    reorderLevel: 3,
    supplier: 'IKEA India',
  },
  {
    name: 'Laptop 15"',
    sku: 'ELEC-LP-001',
    category: 'Electronics',
    price: 55000,
    quantity: 5,
    reorderLevel: 3,
    supplier: 'Dell',
  },
  {
    name: 'Wireless Mouse',
    sku: 'ELEC-MS-002',
    category: 'Electronics',
    price: 799,
    quantity: 3,
    reorderLevel: 10,
    supplier: 'Logitech',
  },
  {
    name: 'Mechanical Keyboard',
    sku: 'ELEC-KB-204',
    category: 'Electronics',
    price: 3499,
    quantity: 12,
    reorderLevel: 5,
    supplier: 'Keychron',
  },
  {
    name: 'Noise-Canceling Headphones',
    sku: 'ELEC-HP-305',
    category: 'Electronics',
    price: 8999,
    quantity: 4,
    reorderLevel: 8,
    supplier: 'Sony',
  },
  {
    name: 'Gel Pen Pack of 15',
    sku: 'STNY-PN-713',
    category: 'Stationery',
    price: 120,
    quantity: 40,
    reorderLevel: 20,
    supplier: 'Cello Pens',
  },
  {
    name: 'Notebook A5',
    sku: 'STNY-NB-404',
    category: 'Stationery',
    price: 80,
    quantity: 8,
    reorderLevel: 15,
    supplier: 'Classmate',
  },
  {
    name: 'T-Shirt',
    sku: 'APRL-TS-010',
    category: 'Apparel',
    price: 599,
    quantity: 50,
    reorderLevel: 15,
    supplier: 'Allen Solly',
  },
  {
    name: 'Jeans',
    sku: 'APRL-JN-011',
    category: 'Apparel',
    price: 2199,
    quantity: 28,
    reorderLevel: 10,
    supplier: 'Levis',
  },
  {
    name: 'Ceramic Coffee Mug',
    sku: 'HOME-MG-001',
    category: 'Home & Kitchen',
    price: 249,
    quantity: 35,
    reorderLevel: 10,
    supplier: 'ClayCraft',
  },
];

async function seedDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inventory_db';
  console.log(`Connecting to ${uri}...`);
  await mongoose.connect(uri);

  console.log('Clearing existing products...');
  await Product.deleteMany({});

  console.log(`Seeding ${seedData.length} products...`);
  const created = await Product.insertMany(seedData);
  console.log(`✅ Successfully seeded ${created.length} products into the database.`);

  await mongoose.disconnect();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error('❌ Seeding failed:', err.message);
  process.exit(1);
});
