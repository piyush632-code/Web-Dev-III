const router = require('express').Router();
const productController = require('../controllers/productController');

// Static specific report/aggregation routes MUST be declared before parameterized `/:id`
router.get('/low-stock', productController.getLowStock);
router.get('/summary', productController.getSummary);

// Base Collection CRUD Routes
router
  .route('/')
  .get(productController.getProducts)
  .post(productController.createProduct);

// Specific Document CRUD Routes
router
  .route('/:id')
  .get(productController.getProduct)
  .put(productController.updateProduct)
  .delete(productController.deleteProduct);

// Specific Stock Adjustment Route
router.patch('/:id/stock', productController.adjustStock);

module.exports = router;
