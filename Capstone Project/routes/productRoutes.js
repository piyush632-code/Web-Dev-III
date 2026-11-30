const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.post('/', verifyToken, authorizeRoles('seller', 'admin'), productController.createProduct);
router.put('/:id', verifyToken, authorizeRoles('seller', 'admin'), productController.updateProduct);
router.delete('/:id', verifyToken, authorizeRoles('seller', 'admin'), productController.deleteProduct);

module.exports = router;
