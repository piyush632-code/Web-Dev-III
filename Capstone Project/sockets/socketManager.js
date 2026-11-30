let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join user room (e.g., customer or seller channel)
    socket.on('join_channel', (data) => {
      const channel = typeof data === 'string' ? data : data?.channel;
      if (channel) {
        socket.join(channel);
        console.log(`[Socket.IO] Socket ${socket.id} joined room "${channel}"`);
        socket.emit('channel_joined', { channel, socketId: socket.id });
      }
    });

    // Leave channel
    socket.on('leave_channel', (channel) => {
      if (channel) {
        socket.leave(channel);
        console.log(`[Socket.IO] Socket ${socket.id} left room "${channel}"`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });
}

function getIO() {
  return ioInstance;
}

// Helper methods to emit real-time events to specific rooms
function notifyNewOrderToSeller(sellerId, orderData) {
  if (ioInstance) {
    ioInstance.to(`seller_${sellerId}`).emit('new_order_alert', {
      message: 'New order received for your product(s)!',
      order: orderData,
      timestamp: new Date().toISOString(),
    });
    ioInstance.to('store_activity').emit('public_activity', {
      type: 'ORDER_PLACED',
      text: `New order placed for ₹${orderData.totalAmount}`,
      timestamp: new Date().toISOString(),
    });
  }
}

function notifyOrderStatusChange(customerId, orderId, newStatus) {
  if (ioInstance) {
    ioInstance.to(`customer_${customerId}`).emit('order_status_update', {
      orderId,
      newStatus,
      message: `Your order status has been updated to "${newStatus}"`,
      timestamp: new Date().toISOString(),
    });
  }
}

function notifyLowStock(product) {
  if (ioInstance) {
    ioInstance.to(`seller_${product.seller}`).emit('low_stock_alert', {
      productId: product._id,
      title: product.title,
      remainingStock: product.quantity,
      message: `Stock level critical for "${product.title}" (${product.quantity} left)`,
    });
    ioInstance.to('store_activity').emit('public_activity', {
      type: 'LOW_STOCK',
      text: `Warning: "${product.title}" stock down to ${product.quantity}`,
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = {
  initSocket,
  getIO,
  notifyNewOrderToSeller,
  notifyOrderStatusChange,
  notifyLowStock,
};
