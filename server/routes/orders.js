const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// All order routes require authentication
router.use(authenticate);

// POST /api/orders — create order from cart
router.post('/', (req, res) => {
  const cartItems = store.getCart(req.user.id);

  if (cartItems.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // Build order items with product details
  const orderItems = [];
  for (const item of cartItems) {
    const product = store.getProductById(item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product ${item.productId} not found` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({
        error: `Insufficient stock for "${product.name}"`,
        available: product.stock,
        requested: item.quantity,
      });
    }
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      total: Math.round(product.price * item.quantity * 100) / 100,
    });
  }

  // Decrease stock
  for (const item of orderItems) {
    const product = store.getProductById(item.productId);
    store.updateProduct(item.productId, { stock: product.stock - item.quantity });
  }

  const orderTotal = orderItems.reduce((sum, item) => sum + item.total, 0);

  const order = store.addOrder({
    userId: req.user.id,
    items: orderItems,
    total: Math.round(orderTotal * 100) / 100,
    shippingAddress: req.body.shippingAddress || null,
  });

  // Clear cart after order
  store.clearCart(req.user.id);

  res.status(201).json(order);
});

// GET /api/orders — list user's orders (admin sees all)
router.get('/', (req, res) => {
  let orders;
  if (req.user.role === 'admin') {
    orders = store.getOrders();
  } else {
    orders = store.getOrdersByUserId(req.user.id);
  }

  // Sort by newest first
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ orders, total: orders.length });
});

// GET /api/orders/:id
router.get('/:id', (req, res) => {
  const order = store.getOrderById(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  // Regular users can only see their own orders
  if (req.user.role !== 'admin' && order.userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json(order);
});

// PUT /api/orders/:id/status — admin only
router.put(
  '/:id/status',
  authorizeAdmin,
  validate({
    status: {
      required: true,
      type: 'string',
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    },
  }),
  (req, res) => {
    const updated = store.updateOrderStatus(req.params.id, req.body.status);
    if (!updated) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(updated);
  },
);

module.exports = router;
