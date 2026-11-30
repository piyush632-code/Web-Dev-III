const jwt = require('jsonwebtoken');
const User = require('../models/User');
const appEvents = require('../events/appEvents');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 */
exports.signup = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email, and password are required' });
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });

    if (existingUser) {
      return res.status(409).json({ message: 'User with this email or username already exists' });
    }

    const newUser = await User.create({
      username,
      email,
      password,
      role: role || 'user',
    });

    // Trigger event-driven architecture feature
    appEvents.emit('user:signup', {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
    });

    // Exact response format matching Lab 4 page 2 screenshot
    return res.status(201).json({
      message: 'User registered',
      id: newUser._id.toString(),
      username: newUser.username,
      email: newUser.email,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message).join(', ');
      return res.status(400).json({ message: messages });
    }
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

/**
 * @desc    Authenticate user & return JWT token
 * @route   POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

    const token = jwt.sign(
      {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
      },
      secret,
      { expiresIn }
    );

    // Trigger event-driven architecture feature
    appEvents.emit('user:login', {
      id: user._id,
      email: user.email,
      username: user.username,
    });

    // Exact response format matching Lab 4 page 3 screenshot
    return res.status(200).json({
      message: 'Login successful',
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};
