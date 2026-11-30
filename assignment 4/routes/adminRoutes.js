const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Admin endpoints require a valid JWT token AND 'admin' role
router.use(verifyToken);
router.use(authorizeRoles('admin'));

router.get('/users', adminController.getAllUsers);
router.get('/system-stats', adminController.getSystemStats);

module.exports = router;
