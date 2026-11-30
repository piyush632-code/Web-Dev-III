const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.use(authorizeRoles('seller', 'admin'));

router.get('/categories', reportController.getCategorySalesAnalytics);
router.get('/top-products', reportController.getTopSellingAndInventoryAnalytics);
router.get('/executive', reportController.getExecutiveOverview);

module.exports = router;
