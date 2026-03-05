const express = require('express');
const router = express.Router();
const { store } = require('../store');

// GET /api/search?q=...
router.get('/', (req, res) => {
  const query = (req.query.q || '').toLowerCase().trim();

  if (!query) {
    return res.status(400).json({ error: 'Search query "q" is required' });
  }

  if (query.length < 2) {
    return res.status(400).json({ error: 'Search query must be at least 2 characters' });
  }

  let products = store.getProducts().filter(p => {
    return p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query);
  });

  // Filter by category if provided
  if (req.query.categoryId) {
    products = products.filter(p => p.categoryId === req.query.categoryId);
  }

  // Pagination
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const total = products.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginated = products.slice(start, start + limit);

  res.json({
    query,
    products: paginated,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  });
});

module.exports = router;
