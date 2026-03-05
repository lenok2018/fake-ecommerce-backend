const express = require('express');
const router = express.Router();
const { store } = require('../store');
const { generateToken } = require('../middleware/jwt');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { hashPassword } = require('../data/seed');

// POST /api/auth/register
router.post(
  '/register',
  validate({
    firstName: { required: true, type: 'string', minLength: 1, maxLength: 50 },
    lastName: { required: true, type: 'string', minLength: 1, maxLength: 50 },
    email: { required: true, type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { required: true, type: 'string', minLength: 6 },
  }),
  (req, res) => {
    const { firstName, lastName, email, password } = req.body;

    if (store.getUserByEmail(email)) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const user = store.addUser({
      firstName,
      lastName,
      email,
      password: hashPassword(password),
      role: 'user',
    });

    const token = generateToken({ userId: user.id, email: user.email, role: user.role });
    store.addToken(token, user.id);

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({ user: userWithoutPassword, token });
  },
);

// POST /api/auth/login
router.post(
  '/login',
  validate({
    email: { required: true, type: 'string' },
    password: { required: true, type: 'string' },
  }),
  (req, res) => {
    const { email, password } = req.body;
    const user = store.getUserByEmail(email);

    if (!user || user.password !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken({ userId: user.id, email: user.email, role: user.role });
    store.addToken(token, user.id);

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
  },
);

// POST /api/auth/logout
router.post('/logout', authenticate, (req, res) => {
  store.removeToken(req.token);
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
