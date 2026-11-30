const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.use(authorizeRoles('customer'));

router.get('/', cartController.getCart);
router.post('/add', cartController.addToCart);
router.put('/update', cartController.updateCartItem);
router.delete('/item/:productId', cartController.removeFromCart);
router.delete('/clear', cartController.clearCart);

module.exports = router;
