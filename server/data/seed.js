const crypto = require('crypto');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function seedData(store) {
  // --- Categories ---
  const categories = [
    { name: 'Electronics', slug: 'electronics', description: 'Electronic devices and gadgets' },
    { name: 'Clothing', slug: 'clothing', description: 'Apparel and fashion items' },
    { name: 'Books', slug: 'books', description: 'Physical and digital books' },
    { name: 'Home & Garden', slug: 'home-garden', description: 'Home improvement and garden supplies' },
    { name: 'Sports', slug: 'sports', description: 'Sports equipment and accessories' },
  ];

  const createdCategories = categories.map(c => store.addCategory(c));

  // --- Products ---
  const products = [
    {
      name: 'Wireless Bluetooth Headphones',
      description: 'Premium noise-cancelling wireless headphones with 30h battery life',
      price: 79.99,
      categoryId: createdCategories[0].id,
      image: 'https://placehold.co/400x400?text=Headphones',
      stock: 150,
      rating: 4.5,
    },
    {
      name: 'Smartphone Case',
      description: 'Shockproof protective case for modern smartphones',
      price: 14.99,
      categoryId: createdCategories[0].id,
      image: 'https://placehold.co/400x400?text=Phone+Case',
      stock: 500,
      rating: 4.2,
    },
    {
      name: 'USB-C Hub Adapter',
      description: '7-in-1 USB-C hub with HDMI, USB 3.0, SD card reader',
      price: 34.99,
      categoryId: createdCategories[0].id,
      image: 'https://placehold.co/400x400?text=USB+Hub',
      stock: 200,
      rating: 4.7,
    },
    {
      name: 'Mechanical Keyboard',
      description: 'RGB backlit mechanical keyboard with Cherry MX switches',
      price: 129.99,
      categoryId: createdCategories[0].id,
      image: 'https://placehold.co/400x400?text=Keyboard',
      stock: 75,
      rating: 4.8,
    },
    {
      name: 'Classic Denim Jacket',
      description: 'Timeless denim jacket for all seasons',
      price: 59.99,
      categoryId: createdCategories[1].id,
      image: 'https://placehold.co/400x400?text=Denim+Jacket',
      stock: 120,
      rating: 4.3,
    },
    {
      name: 'Running Sneakers',
      description: 'Lightweight breathable running shoes with cushioned sole',
      price: 89.99,
      categoryId: createdCategories[1].id,
      image: 'https://placehold.co/400x400?text=Sneakers',
      stock: 200,
      rating: 4.6,
    },
    {
      name: 'Cotton T-Shirt Pack',
      description: 'Pack of 3 premium cotton t-shirts, assorted colors',
      price: 29.99,
      categoryId: createdCategories[1].id,
      image: 'https://placehold.co/400x400?text=T-Shirts',
      stock: 300,
      rating: 4.1,
    },
    {
      name: 'JavaScript: The Good Parts',
      description: 'Classic book on JavaScript best practices by Douglas Crockford',
      price: 24.99,
      categoryId: createdCategories[2].id,
      image: 'https://placehold.co/400x400?text=JS+Book',
      stock: 50,
      rating: 4.4,
    },
    {
      name: 'Clean Code',
      description: 'A Handbook of Agile Software Craftsmanship by Robert C. Martin',
      price: 34.99,
      categoryId: createdCategories[2].id,
      image: 'https://placehold.co/400x400?text=Clean+Code',
      stock: 80,
      rating: 4.9,
    },
    {
      name: 'Ergonomic Office Chair',
      description: 'Adjustable lumbar support office chair with mesh back',
      price: 249.99,
      categoryId: createdCategories[3].id,
      image: 'https://placehold.co/400x400?text=Office+Chair',
      stock: 30,
      rating: 4.6,
    },
    {
      name: 'LED Desk Lamp',
      description: 'Dimmable LED desk lamp with USB charging port',
      price: 39.99,
      categoryId: createdCategories[3].id,
      image: 'https://placehold.co/400x400?text=Desk+Lamp',
      stock: 180,
      rating: 4.3,
    },
    {
      name: 'Yoga Mat',
      description: 'Non-slip premium yoga mat, 6mm thick',
      price: 24.99,
      categoryId: createdCategories[4].id,
      image: 'https://placehold.co/400x400?text=Yoga+Mat',
      stock: 250,
      rating: 4.5,
    },
    {
      name: 'Resistance Bands Set',
      description: 'Set of 5 resistance bands with different tension levels',
      price: 19.99,
      categoryId: createdCategories[4].id,
      image: 'https://placehold.co/400x400?text=Resistance+Bands',
      stock: 400,
      rating: 4.4,
    },
    {
      name: 'Water Bottle',
      description: 'Insulated stainless steel water bottle, 750ml',
      price: 22.99,
      categoryId: createdCategories[4].id,
      image: 'https://placehold.co/400x400?text=Water+Bottle',
      stock: 350,
      rating: 4.7,
    },
    {
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with silent click',
      price: 19.99,
      categoryId: createdCategories[0].id,
      image: 'https://placehold.co/400x400?text=Mouse',
      stock: 220,
      rating: 4.3,
    },
  ];

  products.forEach(p => store.addProduct(p));

  // --- Users ---
  const adminUser = store.addUser({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@store.com',
    password: hashPassword('admin123'),
    role: 'admin',
  });

  const regularUser = store.addUser({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: hashPassword('password123'),
    role: 'user',
  });

  const regularUser2 = store.addUser({
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    password: hashPassword('password123'),
    role: 'user',
  });

  console.log('Seed data loaded:');
  console.log(`  - ${createdCategories.length} categories`);
  console.log(`  - ${products.length} products`);
  console.log(`  - 3 users (1 admin, 2 regular)`);
  console.log('');
  console.log('Default accounts:');
  console.log('  Admin: admin@store.com / admin123');
  console.log('  User:  john@example.com / password123');
  console.log('  User:  jane@example.com / password123');
}

module.exports = { seedData, hashPassword };
