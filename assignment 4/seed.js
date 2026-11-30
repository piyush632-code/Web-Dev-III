require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Note = require('./models/Note');

async function seedData() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secure_platform_db';
  console.log(`Connecting to MongoDB at ${mongoUri}...`);
  await mongoose.connect(mongoUri);

  console.log('Clearing existing users and notes...');
  await User.deleteMany({});
  await Note.deleteMany({});

  console.log('Creating demo users...');
  // Note: Password will be hashed by pre-save hook
  const victor = await User.create({
    username: 'victor',
    email: 'victor@example.com',
    password: '123456',
    role: 'user',
  });

  const admin = await User.create({
    username: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
  });

  const aditi = await User.create({
    username: 'Aditi',
    email: 'aditi@example.com',
    password: 'aditi123',
    role: 'user',
  });

  const rohan = await User.create({
    username: 'Rohan',
    email: 'rohan@example.com',
    password: 'rohan123',
    role: 'user',
  });

  console.log('Creating demo notes for victor...');
  await Note.create([
    {
      title: 'My First Note',
      content: 'This is my first note of web dev -III',
      owner: victor._id,
    },
    {
      title: 'My Second Note',
      content: 'This is my second note of web dev -III',
      owner: victor._id,
    },
  ]);

  console.log('✅ Seeding completed successfully!');
  console.log('Credentials:');
  console.log('  User:  victor@example.com / 123456');
  console.log('  Admin: admin@example.com  / admin123');

  await mongoose.disconnect();
  process.exit(0);
}

seedData().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
