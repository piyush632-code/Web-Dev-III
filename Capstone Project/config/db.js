const mongoose = require('mongoose');

async function connectDB(seedCallback) {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce_capstone_db';

  try {
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 1500 });
    console.log('✅ Connected to MongoDB instance.');
    if (seedCallback) await seedCallback();
  } catch (err) {
    console.log('ℹ️  Local MongoDB not running. Initializing embedded in-memory MongoDB...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create({
      instance: { dbName: 'ecommerce_capstone_db' },
    });
    const inMemoryUri = mongoServer.getUri();
    await mongoose.connect(inMemoryUri);
    console.log('✅ Connected to built-in in-memory MongoDB.');
    if (seedCallback) await seedCallback();
  }
}

module.exports = connectDB;
