const crypto = require('crypto');

function createStore() {
  let users = [];
  let products = [];
  let categories = [];
  let carts = {}; // keyed by userId
  let orders = [];
  let tokens = {}; // token -> userId mapping

  return {
    // --- Users ---
    getUsers: () => [...users],
    getUserById: id => users.find(u => u.id === id),
    getUserByEmail: email => users.find(u => u.email === email),
    addUser: user => {
      const newUser = { id: generateId(), createdAt: new Date().toISOString(), ...user };
      users.push(newUser);
      return newUser;
    },
    updateUser: (id, data) => {
      const index = users.findIndex(u => u.id === id);
      if (index === -1) return null;
      users[index] = { ...users[index], ...data, id };
      return users[index];
    },

    // --- Tokens ---
    addToken: (token, userId) => {
      tokens[token] = userId;
    },
    getUserIdByToken: token => tokens[token] || null,
    removeToken: token => {
      delete tokens[token];
    },

    // --- Products ---
    getProducts: () => [...products],
    getProductById: id => products.find(p => p.id === id),
    addProduct: product => {
      const newProduct = { id: generateId(), createdAt: new Date().toISOString(), ...product };
      products.push(newProduct);
      return newProduct;
    },
    updateProduct: (id, data) => {
      const index = products.findIndex(p => p.id === id);
      if (index === -1) return null;
      products[index] = { ...products[index], ...data, id };
      return products[index];
    },
    deleteProduct: id => {
      const index = products.findIndex(p => p.id === id);
      if (index === -1) return false;
      products.splice(index, 1);
      return true;
    },

    // --- Categories ---
    getCategories: () => [...categories],
    getCategoryById: id => categories.find(c => c.id === id),
    addCategory: category => {
      const newCategory = { id: generateId(), ...category };
      categories.push(newCategory);
      return newCategory;
    },

    // --- Cart ---
    getCart: userId => carts[userId] || [],
    addCartItem: (userId, item) => {
      if (!carts[userId]) carts[userId] = [];
      const existing = carts[userId].find(i => i.productId === item.productId);
      if (existing) {
        existing.quantity += item.quantity;
        return existing;
      }
      const cartItem = { id: generateId(), ...item };
      carts[userId].push(cartItem);
      return cartItem;
    },
    updateCartItem: (userId, itemId, data) => {
      if (!carts[userId]) return null;
      const index = carts[userId].findIndex(i => i.id === itemId);
      if (index === -1) return null;
      carts[userId][index] = { ...carts[userId][index], ...data, id: itemId };
      return carts[userId][index];
    },
    removeCartItem: (userId, itemId) => {
      if (!carts[userId]) return false;
      const index = carts[userId].findIndex(i => i.id === itemId);
      if (index === -1) return false;
      carts[userId].splice(index, 1);
      return true;
    },
    clearCart: userId => {
      carts[userId] = [];
    },

    // --- Orders ---
    getOrders: () => [...orders],
    getOrdersByUserId: userId => orders.filter(o => o.userId === userId),
    getOrderById: id => orders.find(o => o.id === id),
    addOrder: order => {
      const newOrder = {
        id: generateId(),
        status: 'pending',
        createdAt: new Date().toISOString(),
        ...order,
      };
      orders.push(newOrder);
      return newOrder;
    },
    updateOrderStatus: (id, status) => {
      const index = orders.findIndex(o => o.id === id);
      if (index === -1) return null;
      orders[index].status = status;
      orders[index].updatedAt = new Date().toISOString();
      return orders[index];
    },

    // --- Reset ---
    reset: () => {
      users = [];
      products = [];
      categories = [];
      carts = {};
      orders = [];
      tokens = {};
    },
  };
}

function generateId() {
  return crypto.randomUUID();
}

const store = createStore();

module.exports = { store, createStore };
