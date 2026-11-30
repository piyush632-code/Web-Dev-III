const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.post('/checkout', authorizeRoles('customer'), orderController.checkout);
router.get('/my-orders', authorizeRoles('customer'), orderController.getMyOrders);
router.get('/seller/all', authorizeRoles('seller', 'admin'), orderController.getSellerOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', authorizeRoles('seller', 'admin'), orderController.updateOrderStatus);

module.exports = router;
