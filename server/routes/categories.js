const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// GET /api/categories — public
router.get('/', (req, res) => {
  res.json(store.getCategories());
});

// POST /api/categories — admin only
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  validate({
    name: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    slug: { required: true, type: 'string', minLength: 1 },
    description: { type: 'string' },
  }),
  (req, res) => {
    const { name, slug, description } = req.body;
    const category = store.addCategory({ name, slug, description: description || '' });
    res.status(201).json(category);
  },
);

module.exports = router;
