const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', categoryController.getCategories);
router.post('/', verifyToken, authorizeRoles('admin'), categoryController.createCategory);
router.put('/:id', verifyToken, authorizeRoles('admin'), categoryController.updateCategory);
router.delete('/:id', verifyToken, authorizeRoles('admin'), categoryController.deleteCategory);

module.exports = router;
