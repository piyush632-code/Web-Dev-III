const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ customer: req.user.id }).populate('items.product', 'title price quantity imageUrl sku');
    if (!cart) {
      cart = await Cart.create({ customer: req.user.id, items: [] });
    }

    // Server-side calculation
    let total = 0;
    const validatedItems = [];

    for (const item of cart.items) {
      if (item.product) {
        const itemTotal = item.product.price * item.quantity;
        total += itemTotal;
        validatedItems.push({
          productId: item.product._id,
          title: item.product.title,
          sku: item.product.sku,
          price: item.product.price,
          quantity: item.quantity,
          availableStock: item.product.quantity,
          imageUrl: item.product.imageUrl,
          subtotal: itemTotal,
        });
      }
    }

    res.status(200).json({
      success: true,
      itemsCount: validatedItems.length,
      totalAmount: total,
      items: validatedItems,
    });
  } catch (error) {
    next(error);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10);

    if (!productId || qty <= 0) {
      return res.status(400).json({ success: false, message: 'Valid productId and positive quantity are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.quantity < qty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient inventory: Only ${product.quantity} units currently available`,
      });
    }

    let cart = await Cart.findOne({ customer: req.user.id });
    if (!cart) {
      cart = await Cart.create({ customer: req.user.id, items: [] });
    }

    const existingIndex = cart.items.findIndex((item) => item.product.toString() === productId);

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + qty;
      if (product.quantity < newQty) {
        return res.status(400).json({
          success: false,
          message: `Cannot add ${qty} more. Total in cart (${newQty}) exceeds stock of ${product.quantity}`,
        });
      }
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].price = product.price;
    } else {
      cart.items.push({
        product: product._id,
        quantity: qty,
        price: product.price,
      });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: 'Item added to cart',
      itemsCount: cart.items.length,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const qty = parseInt(quantity, 10);

    const cart = await Cart.findOne({ customer: req.user.id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const index = cart.items.findIndex((i) => i.product.toString() === productId);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Item not in cart' });
    }

    if (qty <= 0) {
      cart.items.splice(index, 1);
    } else {
      const product = await Product.findById(productId);
      if (product.quantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock: only ${product.quantity} available`,
        });
      }
      cart.items[index].quantity = qty;
    }

    await cart.save();
    res.status(200).json({ success: true, message: 'Cart updated', cart });
  } catch (error) {
    next(error);
  }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ customer: req.user.id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();

    res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ customer: req.user.id }, { items: [] });
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};
