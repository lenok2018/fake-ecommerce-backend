const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// All cart routes require authentication
router.use(authenticate);

/**
 * @openapi
 * /api/cart:
 *   get:
 *     tags:
 *       - Cart
 *     summary: Get current user's cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart contents
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       productId:
 *                         type: string
 *                       quantity:
 *                         type: integer
 *                       product:
 *                         type: object
 *                         nullable: true
 *                       total:
 *                         type: number
 *                 totalItems:
 *                   type: integer
 *                 cartTotal:
 *                   type: number
 *       401:
 *         description: Authorization token required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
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

/**
 * @openapi
 * /api/cart/items:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Add item to cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       201:
 *         description: Cart item added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 productId:
 *                   type: string
 *                 quantity:
 *                   type: integer
 *       400:
 *         description: Insufficient stock
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 available:
 *                   type: integer
 *       401:
 *         description: Authorization token required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       404:
 *         description: Product not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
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

/**
 * @openapi
 * /api/cart/items/{id}:
 *   put:
 *     tags:
 *       - Cart
 *     summary: Update cart item quantity
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Updated cart item
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 productId:
 *                   type: string
 *                 quantity:
 *                   type: integer
 *       401:
 *         description: Authorization token required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       404:
 *         description: Cart item not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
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

/**
 * @openapi
 * /api/cart/items/{id}:
 *   delete:
 *     tags:
 *       - Cart
 *     summary: Remove item from cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Cart item removed
 *       401:
 *         description: Authorization token required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       404:
 *         description: Cart item not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.delete('/items/:id', (req, res) => {
  const removed = store.removeCartItem(req.user.id, req.params.id);
  if (!removed) {
    return res.status(404).json({ error: 'Cart item not found' });
  }
  res.status(204).send();
});

module.exports = router;
