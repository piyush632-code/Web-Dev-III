const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}
const appEvents = new AppEventEmitter();

appEvents.on('user:registered', (data) => {
  console.log(`[Event: user:registered] New ${data.role} registered: "${data.name}" (${data.email}) [ID: ${data.id}]`);
});

appEvents.on('order:placed', (order) => {
  console.log(`[Event: order:placed] Order #${order._id} created by Customer ${order.customer}. Total: ₹${order.totalAmount}`);
});

appEvents.on('order:status_updated', (data) => {
  console.log(`[Event: order:status_updated] Order #${data.orderId} status changed from "${data.oldStatus}" to "${data.newStatus}"`);
});

appEvents.on('stock:low', (data) => {
  console.log(`⚠️  [Event: stock:low] Product "${data.name}" (SKU: ${data.sku}) stock dropped to ${data.quantity} (Reorder level: ${data.reorderLevel})`);
});

module.exports = appEvents;
