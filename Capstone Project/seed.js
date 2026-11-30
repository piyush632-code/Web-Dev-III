require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');

async function seedData() {
  const isStandAlone = mongoose.connection.readyState === 0;
  if (isStandAlone) {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce_capstone_db';
    console.log(`Connecting to database at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
  }

  console.log('Purging existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
  ]);

  console.log('Seeding Users...');
  const [admin, techSeller, homeSeller, customer1, customer2] = await User.create([
    {
      name: 'Piyush Sharma (Admin)',
      email: 'admin@ecommerce.com',
      password: 'admin123',
      role: 'admin',
      phone: '0000000000',
    },
    {
      name: 'Tech Haven Store (Seller)',
      email: 'techseller@ecommerce.com',
      password: 'seller123',
      role: 'seller',
      phone: '0000000000',
    },
    {
      name: 'Urban Home Decor (Seller)',
      email: 'homeseller@ecommerce.com',
      password: 'seller123',
      role: 'seller',
      phone: '0000000000',
    },
    {
      name: 'Piyush Sharma (Customer)',
      email: 'piyush@student.com',
      password: 'customer123',
      role: 'customer',
      phone: '0000000000',
    },
    {
      name: 'Aditi Verma (Customer)',
      email: 'aditi@customer.com',
      password: 'customer123',
      role: 'customer',
      phone: '0000000000',
    },
  ]);

  console.log('Seeding Categories...');
  const [catElectronics, catHome, catFashion, catBooks] = await Category.create([
    {
      name: 'Electronics & Gadgets',
      slug: 'electronics',
      description: 'Laptops, peripherals, smart gadgets, and high-performance accessories',
    },
    {
      name: 'Home & Ergonomics',
      slug: 'home-living',
      description: 'Ergonomic study furniture, desks, lamps, and modern living',
    },
    {
      name: 'Fashion & Apparel',
      slug: 'fashion',
      description: 'Contemporary wear, jackets, formal clothes, and sportswear',
    },
    {
      name: 'Stationery & Books',
      slug: 'stationery',
      description: 'Academic notebooks, engineering stationery, and desk accessories',
    },
  ]);

  console.log('Seeding Products...');
  const products = await Product.create([
    {
      title: 'UltraSlim Developer Laptop 15.6"',
      sku: 'TECH-LP-01',
      description: '16GB RAM, 512GB NVMe SSD, Quad-core processor tailored for web development and multitasking.',
      price: 58999,
      quantity: 12,
      reorderLevel: 4,
      category: catElectronics._id,
      seller: techSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80',
    },
    {
      title: 'Mechanical RGB Coding Keyboard',
      sku: 'TECH-KB-02',
      description: 'Hot-swappable tactile brown switches, tenkeyless compact layout with custom macro programmable keys.',
      price: 3499,
      quantity: 25,
      reorderLevel: 8,
      category: catElectronics._id,
      seller: techSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',
    },
    {
      title: 'Wireless Ergonomic Vertical Mouse',
      sku: 'TECH-MS-03',
      description: 'Reduces forearm strain with 57-degree natural handshake posture, 4000 DPI high-precision sensor.',
      price: 1899,
      quantity: 4, // Intentionally low stock (<= reorderLevel)
      reorderLevel: 5,
      category: catElectronics._id,
      seller: techSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80',
    },
    {
      title: 'Active Noise Canceling Headphones',
      sku: 'TECH-HP-04',
      description: 'Premium over-ear acoustic headphones with 40-hour battery life and multi-point Bluetooth pairing.',
      price: 7999,
      quantity: 18,
      reorderLevel: 5,
      category: catElectronics._id,
      seller: techSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
    },
    {
      title: 'Motorized Dual-Motor Standing Desk',
      sku: 'HOME-DK-11',
      description: 'Heavy duty steel frame, smooth height adjustment 70-120cm with digital memory presets.',
      price: 18499,
      quantity: 6,
      reorderLevel: 3,
      category: catHome._id,
      seller: homeSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500&q=80',
    },
    {
      title: 'Ergonomic Mesh Executive Chair',
      sku: 'HOME-CH-12',
      description: '3D adjustable armrests, adaptive lumbar spine support, breathable Korean mesh.',
      price: 9999,
      quantity: 2, // Critical low stock
      reorderLevel: 4,
      category: catHome._id,
      seller: homeSeller._id,
      imageUrl: '/executive-chair.svg',
    },
    {
      title: 'Architectural LED Desk Light Bar',
      sku: 'HOME-LG-13',
      description: 'Asymmetric optical design, zero screen glare, touch dimmer with color temperature settings.',
      price: 2499,
      quantity: 30,
      reorderLevel: 10,
      category: catHome._id,
      seller: homeSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&q=80',
    },
    {
      title: 'Full-Grain Leather Laptop Backpack',
      sku: 'FASH-BP-21',
      description: 'Weatherproof premium canvas with vintage saddle leather trims, padded 16-inch laptop compartment.',
      price: 3299,
      quantity: 15,
      reorderLevel: 5,
      category: catFashion._id,
      seller: homeSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80',
    },
    {
      title: 'Hardbound Dotted Tech Journal (Pack of 3)',
      sku: 'STAT-NB-31',
      description: '120 GSM bleed-resistant ivory pages, lay-flat thread binding, ribbon bookmark.',
      price: 699,
      quantity: 50,
      reorderLevel: 15,
      category: catBooks._id,
      seller: homeSeller._id,
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80',
    },
  ]);

  console.log('Seeding Sample Orders for Aggregation Analytics...');
  await Order.create([
    {
      customer: customer1._id,
      items: [
        {
          product: products[0]._id,
          title: products[0].title,
          sku: products[0].sku,
          price: products[0].price,
          quantity: 1,
          seller: products[0].seller,
        },
        {
          product: products[1]._id,
          title: products[1].title,
          sku: products[1].sku,
          price: products[1].price,
          quantity: 2,
          seller: products[1].seller,
        },
      ],
      totalAmount: products[0].price + products[1].price * 2,
      shippingAddress: {
        fullName: 'Demo Customer',
        street: '123 Demo Street',
        city: 'Demo City',
        state: 'Demo State',
        postalCode: '000000',
        phone: '0000000000',
      },
      paymentMethod: 'simulated_card',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      statusHistory: [
        { status: 'placed', comment: 'Order verified' },
        { status: 'processing', comment: 'Packed at warehouse' },
        { status: 'delivered', comment: 'Delivered successfully' },
      ],
    },
    {
      customer: customer2._id,
      items: [
        {
          product: products[3]._id,
          title: products[3].title,
          sku: products[3].sku,
          price: products[3].price,
          quantity: 1,
          seller: products[3].seller,
        },
        {
          product: products[5]._id,
          title: products[5].title,
          sku: products[5].sku,
          price: products[5].price,
          quantity: 1,
          seller: products[5].seller,
        },
      ],
      totalAmount: products[3].price + products[5].price,
      shippingAddress: {
        fullName: 'Demo Customer',
        street: '123 Demo Street',
        city: 'Demo City',
        state: 'Demo State',
        postalCode: '000000',
        phone: '0000000000',
      },
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      orderStatus: 'shipped',
      statusHistory: [
        { status: 'placed', comment: 'Paid via UPI' },
        { status: 'processing', comment: 'Courier dispatched' },
        { status: 'shipped', comment: 'In transit' },
      ],
    },
    {
      customer: customer1._id,
      items: [
        {
          product: products[7]._id,
          title: products[7].title,
          sku: products[7].sku,
          price: products[7].price,
          quantity: 2,
          seller: products[7].seller,
        },
        {
          product: products[8]._id,
          title: products[8].title,
          sku: products[8].sku,
          price: products[8].price,
          quantity: 3,
          seller: products[8].seller,
        },
      ],
      totalAmount: products[7].price * 2 + products[8].price * 3,
      shippingAddress: {
        fullName: 'Demo Customer',
        street: '123 Demo Street',
        city: 'Demo City',
        state: 'Demo State',
        postalCode: '000000',
        phone: '0000000000',
      },
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'pending',
      orderStatus: 'placed',
      statusHistory: [{ status: 'placed', comment: 'Order placed, awaiting fulfillment' }],
    },
  ]);

  console.log('\n===============================================================');
  console.log('✅ Capstone Seeding Completed Successfully!');
  console.log('===============================================================');
  console.log('🔑 Credentials to Test Roles (RBAC):');
  console.log('  👑 Admin:     admin@ecommerce.com       / admin123');
  console.log('  🏬 Seller:    techseller@ecommerce.com  / seller123');
  console.log('  👤 Customer:  piyush@student.com        / customer123');
  console.log('===============================================================\n');

  if (isStandAlone) {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}

module.exports = seedData;
