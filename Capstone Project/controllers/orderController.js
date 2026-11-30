const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const appEvents = require('../events/appEvents');
const { notifyNewOrderToSeller, notifyOrderStatusChange, notifyLowStock } = require('../sockets/socketManager');

exports.checkout = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'simulated_card' } = req.body;

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.fullName) {
      return res.status(400).json({
        success: false,
        message: 'Complete shipping address (fullName, street, city, state, postalCode, phone) is required',
      });
    }

    const cart = await Cart.findOne({ customer: req.user.id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Shopping cart is empty' });
    }

    const orderItems = [];
    let totalAmount = 0;
    const sellersSet = new Set();

    // Step 1: Pre-validate all items before deducting stock
    for (const item of cart.items) {
      if (!item.product) {
        return res.status(400).json({ success: false, message: 'One or more items in your cart no longer exist' });
      }

      if (item.product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Product "${item.product.title}" has insufficient stock. Only ${item.product.quantity} left.`,
        });
      }
    }

    // Step 2: Atomic stock deduction preventing concurrent race conditions
    for (const item of cart.items) {
      const product = await Product.findOneAndUpdate(
        {
          _id: item.product._id,
          quantity: { $gte: item.quantity },
        },
        { $inc: { quantity: -item.quantity } },
        { new: true }
      );

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Failed to reserve stock for "${item.product.title}". Stock changed during checkout.`,
        });
      }

      // Check if stock dropped to low levels
      if (product.quantity <= product.reorderLevel) {
        appEvents.emit('stock:low', {
          _id: product._id,
          name: product.title,
          sku: product.sku,
          quantity: product.quantity,
          reorderLevel: product.reorderLevel,
        });
        notifyLowStock(product);
      }

      const itemSubtotal = product.price * item.quantity;
      totalAmount += itemSubtotal;
      sellersSet.add(product.seller.toString());

      orderItems.push({
        product: product._id,
        title: product.title,
        sku: product.sku,
        price: product.price,
        quantity: item.quantity,
        seller: product.seller,
      });
    }

    // Step 3: Create Order document
    const order = await Order.create({
      customer: req.user.id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'paid',
      orderStatus: 'placed',
      statusHistory: [{ status: 'placed', comment: 'Order placed by customer' }],
    });

    // Step 4: Clear cart
    cart.items = [];
    await cart.save();

    // Step 5: Trigger Event & Real-time WebSockets
    appEvents.emit('order:placed', order);

    for (const sellerId of sellersSet) {
      notifyNewOrderToSeller(sellerId, order);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user.id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'title imageUrl sku');

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('items.product', 'title imageUrl sku');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Customer or Seller or Admin check
    const isCustomer = order.customer._id.toString() === req.user.id;
    const isSeller = order.items.some((item) => item.seller.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isSeller && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied: You cannot view this order' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

exports.getSellerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user.id })
      .sort({ createdAt: -1 })
      .populate('customer', 'name email');

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, comment } = req.body;
    const validStatuses = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Only Seller of the items or Admin can update
    const isSeller = order.items.some((i) => i.seller.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isSeller && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied: Insufficient privileges' });
    }

    const oldStatus = order.orderStatus;
    order.orderStatus = status;
    order.statusHistory.push({ status, comment: comment || `Status updated to ${status}` });

    // If order was cancelled, atomically restore inventory
    if (status === 'cancelled' && oldStatus !== 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { quantity: item.quantity },
        });
      }
    }

    await order.save();

    // Trigger Event & WebSockets
    appEvents.emit('order:status_updated', {
      orderId: order._id,
      oldStatus,
      newStatus: status,
      customer: order.customer,
    });

    notifyOrderStatusChange(order.customer, order._id, status);

    res.status(200).json({ success: true, message: `Order status updated to ${status}`, order });
  } catch (error) {
    next(error);
  }
};
