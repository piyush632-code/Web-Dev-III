require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const authRoutes = require('./routes/authRoutes');
const notesRoutes = require('./routes/notesRoutes');
const adminRoutes = require('./routes/adminRoutes');
const appEvents = require('./events/appEvents');
const User = require('./models/User');
const Note = require('./models/Note');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/admin', adminRoutes);

// Fallback 404 Route
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ message: err.message || 'Internal Server Error' });
});

// Real-Time Socket.IO Handling (Matching Fig 3 Console Output)
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Room Join Event
  socket.on('join_room', (data) => {
    const room = typeof data === 'string' ? data : data?.room || 'general';
    const username = data?.username || socket.id;

    socket.join(room);
    console.log(`${socket.id} joined room ${room}`);

    socket.to(room).emit('user_joined', {
      username,
      room,
      socketId: socket.id,
      timestamp: new Date().toISOString(),
    });
  });

  // Message Send Event
  socket.on('send_message', (data) => {
    const room = data?.room || 'general';
    const sender = data?.sender || 'Anonymous';
    const message = data?.message || '';

    // Exactly matches the screenshot console log in Fig 3: [general] Aditi: Hey team, backend is ready 🚀
    console.log(`[${room}] ${sender}: ${message}`);

    // Emit application event
    appEvents.emit('chat:message', { room, sender, message });

    // Broadcast to everyone in the room
    io.to(room).emit('receive_message', {
      room,
      sender,
      message,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on('disconnect', () => {
    // Optional disconnect log
  });
});

const PORT = process.env.PORT || 5000;

async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const victor = await User.create({
      username: 'victor',
      email: 'victor@example.com',
      password: '123456',
      role: 'user',
    });

    await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });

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
    console.log('📦 Initialized database with demo users and notes.');
  }
}

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'replace_with_a_long_random_secret') {
    throw new Error('Set JWT_SECRET in .env to a unique random value before starting the server.');
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secure_platform_db';

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 1500 });
    console.log('✅ Connected to MongoDB instance.');
    await seedIfEmpty();
  } catch (err) {
    console.log('ℹ️  Local MongoDB not running. Launching built-in in-memory MongoDB...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create({
      instance: { dbName: 'secure_platform_db' },
    });
    await mongoose.connect(mongoServer.getUri());
    console.log('✅ Connected to built-in in-memory MongoDB.');
    await seedIfEmpty();
  }

  server.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
    console.log(`\n=============================================================`);
    console.log(`🚀 i7Lab 4: Secure Connect and Communication Platform`);
    console.log(`👤 Student: Piyush Sharma`);
    console.log(`📚 Web Dev III - Unit 4 Lab Practical`);
    console.log(`=============================================================`);
    console.log(`🌐 Web App & Chat UI:    http://localhost:${PORT}`);
    console.log(`🔐 Auth API:             http://localhost:${PORT}/api/auth`);
    console.log(`📝 Notes API:            http://localhost:${PORT}/api/notes`);
    console.log(`👑 Admin API:            http://localhost:${PORT}/api/admin`);
    console.log(`💬 Socket.IO Status:     Active`);
    console.log(`=============================================================\n`);
  });
}

startServer().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
