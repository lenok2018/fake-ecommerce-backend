const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// GET /api/products — public, with filtering, sorting, pagination
router.get('/', (req, res) => {
  let products = store.getProducts();

  // Filter by category
  if (req.query.categoryId) {
    products = products.filter(p => p.categoryId === req.query.categoryId);
  }

  // Filter by price range
  if (req.query.minPrice) {
    products = products.filter(p => p.price >= parseFloat(req.query.minPrice));
  }
  if (req.query.maxPrice) {
    products = products.filter(p => p.price <= parseFloat(req.query.maxPrice));
  }

  // Filter by in-stock
  if (req.query.inStock === 'true') {
    products = products.filter(p => p.stock > 0);
  }

  // Sort
  const sortBy = req.query.sortBy || 'createdAt';
  const order = req.query.order === 'asc' ? 1 : -1;
  products.sort((a, b) => {
    if (a[sortBy] < b[sortBy]) return -1 * order;
    if (a[sortBy] > b[sortBy]) return 1 * order;
    return 0;
  });

  // Pagination
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const total = products.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedProducts = products.slice(start, start + limit);

  res.json({
    products: paginatedProducts,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  });
});

// GET /api/products/:id — public
router.get('/:id', (req, res) => {
  const product = store.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// POST /api/products — admin only
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  validate({
    name: { required: true, type: 'string', minLength: 1, maxLength: 200 },
    description: { required: true, type: 'string', minLength: 1 },
    price: { required: true, type: 'number', min: 0 },
    categoryId: { required: true, type: 'string' },
    stock: { required: true, type: 'number', min: 0 },
  }),
  (req, res) => {
    const { name, description, price, categoryId, image, stock, rating } = req.body;

    // Verify category exists
    if (!store.getCategoryById(categoryId)) {
      return res.status(400).json({ error: 'Category not found' });
    }

    const product = store.addProduct({
      name,
      description,
      price,
      categoryId,
      image: image || 'https://placehold.co/400x400?text=Product',
      stock,
      rating: rating || 0,
    });

    res.status(201).json(product);
  },
);

// PUT /api/products/:id — admin only
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  validate({
    name: { type: 'string', minLength: 1, maxLength: 200 },
    description: { type: 'string', minLength: 1 },
    price: { type: 'number', min: 0 },
    stock: { type: 'number', min: 0 },
  }),
  (req, res) => {
    const existing = store.getProductById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { name, description, price, categoryId, image, stock, rating } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (categoryId !== undefined) {
      if (!store.getCategoryById(categoryId)) {
        return res.status(400).json({ error: 'Category not found' });
      }
      updateData.categoryId = categoryId;
    }
    if (image !== undefined) updateData.image = image;
    if (stock !== undefined) updateData.stock = stock;
    if (rating !== undefined) updateData.rating = rating;

    const updated = store.updateProduct(req.params.id, updateData);
    res.json(updated);
  },
);

// DELETE /api/products/:id — admin only
router.delete('/:id', authenticate, authorizeAdmin, (req, res) => {
  const deleted = store.deleteProduct(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.status(204).send();
});

module.exports = router;
