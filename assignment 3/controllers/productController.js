const Product = require('../models/Product');

// Helper to wrap async controller methods and forward errors to centralized error handler
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const createNotFoundError = (message = 'Product not found') => {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
};

/**
 * @desc    Create a new product
 * @route   POST /api/products
 */
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

/**
 * @desc    Get all products with filtering, sorting, and pagination
 * @route   GET /api/products
 * @query   category, supplier, search, minPrice, maxPrice, inStock, sort, page, limit
 */
exports.getProducts = asyncHandler(async (req, res) => {
  const { category, supplier, minPrice, maxPrice, search, sort, inStock } = req.query;

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);

  const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const filter = {};

  // Exact category match (case-insensitive)
  if (category) {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }

  // Substring supplier match (case-insensitive)
  if (supplier) {
    filter.supplier = new RegExp(escapeRegex(supplier), 'i');
  }

  // Search keyword in product name (case-insensitive)
  if (search) {
    filter.name = new RegExp(escapeRegex(search), 'i');
  }

  // Price range filtering
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  // In-stock availability filter
  if (inStock === 'true') {
    filter.quantity = { $gt: 0 };
  } else if (inStock === 'false') {
    filter.quantity = { $eq: 0 };
  }

  // Sorting: support comma-separated fields like "price,-quantity"
  const sortBy = sort ? sort.split(',').join(' ') : '-createdAt';

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  res.json({
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
    count: products.length,
    products,
  });
});

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 */
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw createNotFoundError();
  }
  res.json(product);
});

/**
 * @desc    Update product details
 * @route   PUT /api/products/:id
 */
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw createNotFoundError();
  }
  res.json(product);
});

/**
 * @desc    Stock adjustment (restock or sale)
 * @route   PATCH /api/products/:id/stock
 * @body    { "change": 10 } or { "change": -3 }
 */
exports.adjustStock = asyncHandler(async (req, res) => {
  const change = Number(req.body.change);

  if (!Number.isInteger(change) || change === 0) {
    const error = new Error('"change" must be a non-zero integer representing stock adjustment');
    error.statusCode = 400;
    throw error;
  }

  // Atomic operation: safe against concurrency and prevents stock going below zero on sale
  const product = await Product.findOneAndUpdate(
    {
      _id: req.params.id,
      quantity: { $gte: change < 0 ? -change : 0 },
    },
    { $inc: { quantity: change } },
    { new: true, runValidators: true }
  );

  if (!product) {
    const exists = await Product.exists({ _id: req.params.id });
    if (!exists) {
      throw createNotFoundError();
    }
    const error = new Error('Insufficient stock for this sale operation');
    error.statusCode = 400;
    throw error;
  }

  res.json({
    message: 'Stock updated',
    product,
  });
});

/**
 * @desc    Delete product by ID
 * @route   DELETE /api/products/:id
 */
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw createNotFoundError();
  }
  res.json({
    message: 'Product deleted',
    id: product.id || product._id,
  });
});

/**
 * @desc    Low-stock alert report (quantity <= reorderLevel)
 * @route   GET /api/products/low-stock
 */
exports.getLowStock = asyncHandler(async (req, res) => {
  const lowStockItems = await Product.find({
    $expr: { $lte: ['$quantity', '$reorderLevel'] },
  }).sort('quantity');

  res.json({
    count: lowStockItems.length,
    lowStockItems,
  });
});

/**
 * @desc    Category-wise inventory summary using MongoDB aggregation
 * @route   GET /api/products/summary
 */
exports.getSummary = asyncHandler(async (req, res) => {
  const summary = await Product.aggregate([
    {
      $group: {
        _id: '$category',
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        totalStockValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        avgPrice: { $avg: '$price' },
      },
    },
    {
      $sort: { totalStockValue: -1 },
    },
  ]);

  res.json({
    categories: summary.length,
    summary,
  });
});
