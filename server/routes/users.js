const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// GET /api/users — admin only, list all users
router.get('/', authenticate, authorizeAdmin, (req, res) => {
  const users = store.getUsers().map(({ password, ...user }) => user);
  res.json({ users, total: users.length });
});

// GET /api/users/:id
router.get('/:id', authenticate, (req, res) => {
  // Users can only view their own profile, admins can view any
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const user = store.getUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

// PUT /api/users/:id
router.put(
  '/:id',
  authenticate,
  validate({
    firstName: { type: 'string', minLength: 1, maxLength: 50 },
    lastName: { type: 'string', minLength: 1, maxLength: 50 },
    email: { type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  }),
  (req, res) => {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { firstName, lastName, email } = req.body;
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (email !== undefined) {
      const existing = store.getUserByEmail(email);
      if (existing && existing.id !== req.params.id) {
        return res.status(409).json({ error: 'Email already in use' });
      }
      updateData.email = email;
    }

    const updated = store.updateUser(req.params.id, updateData);
    if (!updated) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = updated;
    res.json(userWithoutPassword);
  },
);

module.exports = router;
