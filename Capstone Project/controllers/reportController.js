const Order = require('../models/Order');
const Product = require('../models/Product');

/**
 * Aggregation Pipeline 1: Category-Wise Sales and Revenue Analytics
 * Unwinds items, matches completed/placed orders, joins products & categories, groups by category
 */
exports.getCategorySalesAnalytics = async (req, res, next) => {
  try {
    const report = await Order.aggregate([
      // Only include non-cancelled orders
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productDoc',
        },
      },
      { $unwind: '$productDoc' },
      {
        $lookup: {
          from: 'categories',
          localField: 'productDoc.category',
          foreignField: '_id',
          as: 'categoryDoc',
        },
      },
      { $unwind: '$categoryDoc' },
      {
        $group: {
          _id: '$categoryDoc.name',
          categorySlug: { $first: '$categoryDoc.slug' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          totalUnitsSold: { $sum: '$items.quantity' },
          uniqueOrders: { $addToSet: '$_id' },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          categorySlug: 1,
          totalRevenue: 1,
          totalUnitsSold: 1,
          totalOrdersCount: { $size: '$uniqueOrders' },
          averageRevenuePerUnit: {
            $cond: [
              { $gt: ['$totalUnitsSold', 0] },
              { $round: [{ $divide: ['$totalRevenue', '$totalUnitsSold'] }, 2] },
              0,
            ],
          },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    res.status(200).json({
      success: true,
      reportName: 'Category Sales & Revenue Analytics (Aggregation Pipeline 1)',
      categoriesCount: report.length,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Aggregation Pipeline 2: Top Selling Products with Live Stock & Inventory Reorder Alerts
 */
exports.getTopSellingAndInventoryAnalytics = async (req, res, next) => {
  try {
    const report = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          productTitle: { $first: '$items.title' },
          sku: { $first: '$items.sku' },
          totalQuantitySold: { $sum: '$items.quantity' },
          totalRevenueGenerated: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'liveProduct',
        },
      },
      { $unwind: '$liveProduct' },
      {
        $project: {
          _id: 1,
          productTitle: 1,
          sku: 1,
          totalQuantitySold: 1,
          totalRevenueGenerated: 1,
          currentStock: '$liveProduct.quantity',
          reorderLevel: '$liveProduct.reorderLevel',
          stockStatus: {
            $cond: [
              { $lte: ['$liveProduct.quantity', '$liveProduct.reorderLevel'] },
              'CRITICAL_LOW_STOCK',
              'HEALTHY_STOCK',
            ],
          },
        },
      },
      { $sort: { totalQuantitySold: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      reportName: 'Top Selling Products & Inventory Status (Aggregation Pipeline 2)',
      topItemsCount: report.length,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Platform Executive Overview (KPIs)
 */
exports.getExecutiveOverview = async (req, res, next) => {
  try {
    const overview = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalGrossRevenue: {
            $sum: {
              $cond: [{ $ne: ['$orderStatus', 'cancelled'] }, '$totalAmount', 0],
            },
          },
          totalOrders: { $sum: 1 },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] },
          },
          placedOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'placed'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'cancelled'] }, 1, 0] },
          },
          averageOrderValue: {
            $avg: {
              $cond: [{ $ne: ['$orderStatus', 'cancelled'] }, '$totalAmount', null],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalGrossRevenue: 1,
          totalOrders: 1,
          deliveredOrders: 1,
          placedOrders: 1,
          cancelledOrders: 1,
          averageOrderValue: { $round: ['$averageOrderValue', 2] },
        },
      },
    ]);

    const lowStockCount = await Product.countDocuments({
      $expr: { $lte: ['$quantity', '$reorderLevel'] },
    });

    res.status(200).json({
      success: true,
      overview: overview[0] || {
        totalGrossRevenue: 0,
        totalOrders: 0,
        deliveredOrders: 0,
        placedOrders: 0,
        cancelledOrders: 0,
        averageOrderValue: 0,
      },
      criticalLowStockProducts: lowStockCount,
    });
  } catch (error) {
    next(error);
  }
};
