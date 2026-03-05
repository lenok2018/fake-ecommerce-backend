const express = require('express');
const cors = require('cors');
const { store } = require('./store');
const { seedData } = require('./data/seed');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const productsRoutes = require('./routes/products');
const categoriesRoutes = require('./routes/categories');
const cartRoutes = require('./routes/cart');
const ordersRoutes = require('./routes/orders');
const searchRoutes = require('./routes/search');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Seed data on startup
seedData(store);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/search', searchRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Reset store (useful for tests)
app.post('/api/reset', (req, res) => {
  store.reset();
  seedData(store);
  res.json({ message: 'Store reset to initial state' });
});

// Error handler
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Fake ecommerce backend running on http://localhost:${PORT}`);
});

module.exports = { app, server };
