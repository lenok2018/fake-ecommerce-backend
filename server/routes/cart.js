const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// All cart routes require authentication
router.use(authenticate);

// GET /api/cart
router.get('/', (req, res) => {
  const cartItems = store.getCart(req.user.id);

  // Enrich cart items with product details
  const enriched = cartItems.map(item => {
    const product = store.getProductById(item.productId);
    return {
      ...item,
      product: product || null,
      total: product ? product.price * item.quantity : 0,
    };
  });

  const cartTotal = enriched.reduce((sum, item) => sum + item.total, 0);

  res.json({
    items: enriched,
    totalItems: enriched.length,
    cartTotal: Math.round(cartTotal * 100) / 100,
  });
});

// POST /api/cart/items
router.post(
  '/items',
  validate({
    productId: { required: true, type: 'string' },
    quantity: { required: true, type: 'number', min: 1 },
  }),
  (req, res) => {
    const { productId, quantity } = req.body;

    const product = store.getProductById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock', available: product.stock });
    }

    const cartItem = store.addCartItem(req.user.id, { productId, quantity });
    res.status(201).json(cartItem);
  },
);

// PUT /api/cart/items/:id
router.put(
  '/items/:id',
  validate({
    quantity: { required: true, type: 'number', min: 1 },
  }),
  (req, res) => {
    const updated = store.updateCartItem(req.user.id, req.params.id, {
      quantity: req.body.quantity,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json(updated);
  },
);

// DELETE /api/cart/items/:id
router.delete('/items/:id', (req, res) => {
  const removed = store.removeCartItem(req.user.id, req.params.id);
  if (!removed) {
    return res.status(404).json({ error: 'Cart item not found' });
  }
  res.status(204).send();
});

module.exports = router;
