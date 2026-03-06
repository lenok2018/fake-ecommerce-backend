# Fake Ecommerce Backend — API Documentation

Фейковий бекенд для automation testing ecommerce store.  
In-memory storage (дані зберігаються тільки поки сервер запущений).

## Запуск

```bash
npm run server
```

Сервер стартує на `http://localhost:3000` (або `PORT` з env).

## OpenAPI Spec

Повна OpenAPI 3.0.3 специфікація доступна у файлі [`openapi.yaml`](../openapi.yaml) в корені проєкту.  
Усі ендпоінти задокументовані з request/response schemas, статус-кодами та параметрами.  
Також кожен роут у `server/routes/*.js` має `@openapi` JSDoc-блок.

---

## Seed Users (акаунти за замовчуванням)

| #   | Role      | First Name | Last Name | Email              | Password      |
| --- | --------- | ---------- | --------- | ------------------ | ------------- |
| 1   | **admin** | Admin      | User      | `admin@store.com`  | `admin123`    |
| 2   | user      | John       | Doe       | `john@example.com` | `password123` |
| 3   | user      | Jane       | Smith     | `jane@example.com` | `password123` |

---

## Seed Categories

| #   | Name          | Slug          | Description                          |
| --- | ------------- | ------------- | ------------------------------------ |
| 1   | Electronics   | `electronics` | Electronic devices and gadgets       |
| 2   | Clothing      | `clothing`    | Apparel and fashion items            |
| 3   | Books         | `books`       | Physical and digital books           |
| 4   | Home & Garden | `home-garden` | Home improvement and garden supplies |
| 5   | Sports        | `sports`      | Sports equipment and accessories     |

---

## Seed Products (15 items)

| #   | Name                          | Price   | Category      | Stock | Rating |
| --- | ----------------------------- | ------- | ------------- | ----- | ------ |
| 1   | Wireless Bluetooth Headphones | $79.99  | Electronics   | 150   | 4.5    |
| 2   | Smartphone Case               | $14.99  | Electronics   | 500   | 4.2    |
| 3   | USB-C Hub Adapter             | $34.99  | Electronics   | 200   | 4.7    |
| 4   | Mechanical Keyboard           | $129.99 | Electronics   | 75    | 4.8    |
| 5   | Classic Denim Jacket          | $59.99  | Clothing      | 120   | 4.3    |
| 6   | Running Sneakers              | $89.99  | Clothing      | 200   | 4.6    |
| 7   | Cotton T-Shirt Pack           | $29.99  | Clothing      | 300   | 4.1    |
| 8   | JavaScript: The Good Parts    | $24.99  | Books         | 50    | 4.4    |
| 9   | Clean Code                    | $34.99  | Books         | 80    | 4.9    |
| 10  | Ergonomic Office Chair        | $249.99 | Home & Garden | 30    | 4.6    |
| 11  | LED Desk Lamp                 | $39.99  | Home & Garden | 180   | 4.3    |
| 12  | Yoga Mat                      | $24.99  | Sports        | 250   | 4.5    |
| 13  | Resistance Bands Set          | $19.99  | Sports        | 400   | 4.4    |
| 14  | Water Bottle                  | $22.99  | Sports        | 350   | 4.7    |
| 15  | Wireless Mouse                | $19.99  | Electronics   | 220   | 4.3    |

---

## API Endpoints

### Utility

| Method | Endpoint      | Auth | Description                                         |
| ------ | ------------- | ---- | --------------------------------------------------- |
| GET    | `/api/health` | —    | Health check                                        |
| POST   | `/api/reset`  | —    | Reset store to initial seed data (for test cleanup) |

---

### Auth

| Method | Endpoint             | Auth   | Description              |
| ------ | -------------------- | ------ | ------------------------ |
| POST   | `/api/auth/register` | —      | Register new user        |
| POST   | `/api/auth/login`    | —      | Login, returns JWT token |
| POST   | `/api/auth/logout`   | Bearer | Logout (revokes token)   |

**Register** — `POST /api/auth/register`

```http
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "firstName": "Test",
  "lastName": "User",
  "email": "test@example.com",
  "password": "mypassword"
}
```

Response `201`:

```json
{
  "user": { "id": "uuid", "firstName": "Test", "lastName": "User", "email": "test@example.com", "role": "user", "createdAt": "..." },
  "token": "eyJ..."
}
```

**Login** — `POST /api/auth/login`

```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@store.com",
  "password": "admin123"
}
```

Response `200`:

```json
{
  "user": { "id": "uuid", "firstName": "Admin", "lastName": "User", "email": "admin@store.com", "role": "admin", "createdAt": "..." },
  "token": "eyJ..."
}
```

**Logout** — `POST /api/auth/logout`

```http
POST http://localhost:3000/api/auth/logout
Authorization: Bearer {{token}}
```

Response `200`: `{ "message": "Logged out successfully" }`

---

### Users

| Method | Endpoint         | Auth   | Description                        |
| ------ | ---------------- | ------ | ---------------------------------- |
| GET    | `/api/users`     | Admin  | List all users                     |
| GET    | `/api/users/:id` | Bearer | Get user profile (own or admin)    |
| PUT    | `/api/users/:id` | Bearer | Update user profile (own or admin) |

**Get All Users** — `GET /api/users` (admin only)

```http
GET http://localhost:3000/api/users
Authorization: Bearer {{token}}
```

**Get User by ID** — `GET /api/users/:id`

```http
GET http://localhost:3000/api/users/{{userId}}
Authorization: Bearer {{token}}
```

**Update User** — `PUT /api/users/:id`

```http
PUT http://localhost:3000/api/users/{{userId}}
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "firstName": "Updated",
  "lastName": "Name",
  "email": "new@email.com"
}
```

---

### Products

| Method | Endpoint            | Auth  | Description                  |
| ------ | ------------------- | ----- | ---------------------------- |
| GET    | `/api/products`     | —     | List products (public)       |
| GET    | `/api/products/:id` | —     | Get product details (public) |
| POST   | `/api/products`     | Admin | Create product               |
| PUT    | `/api/products/:id` | Admin | Update product               |
| DELETE | `/api/products/:id` | Admin | Delete product               |

**List Products** — `GET /api/products`  
Query parameters:
| Param | Type | Description |
|-------|------|-------------|
| `categoryId` | string | Filter by category UUID |
| `minPrice` | number | Minimum price filter |
| `maxPrice` | number | Maximum price filter |
| `inStock` | `"true"` | Only products with stock > 0 |
| `sortBy` | string | Field to sort by (e.g. `price`, `name`, `rating`, `createdAt`) |
| `order` | `"asc"` / `"desc"` | Sort direction (default: `desc`) |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

**Get All Products** — `GET /api/products`

```http
GET http://localhost:3000/api/products?page=1&limit=10&sortBy=price&order=asc
```

**Get Product by ID** — `GET /api/products/:id`

```http
GET http://localhost:3000/api/products/{{productId}}
```

**Create Product** — `POST /api/products` (admin only)

```http
POST http://localhost:3000/api/products
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "name": "New Product",
  "description": "Product description",
  "price": 49.99,
  "categoryId": "{{categoryId}}",
  "stock": 100,
  "image": "https://placehold.co/400x400?text=New",
  "rating": 4.0
}
```

**Update Product** — `PUT /api/products/:id` (admin only)

```http
PUT http://localhost:3000/api/products/{{productId}}
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "name": "Updated Product Name",
  "price": 59.99
}
```

**Delete Product** — `DELETE /api/products/:id` (admin only)

```http
DELETE http://localhost:3000/api/products/{{productId}}
Authorization: Bearer {{token}}
```

---

### Categories

| Method | Endpoint          | Auth  | Description                  |
| ------ | ----------------- | ----- | ---------------------------- |
| GET    | `/api/categories` | —     | List all categories (public) |
| POST   | `/api/categories` | Admin | Create category              |

**Get All Categories** — `GET /api/categories`

```http
GET http://localhost:3000/api/categories
```

**Create Category** — `POST /api/categories` (admin only)

```http
POST http://localhost:3000/api/categories
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "name": "New Category",
  "slug": "new-category",
  "description": "Category description"
}
```

---

### Cart

All cart endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint              | Auth   | Description             |
| ------ | --------------------- | ------ | ----------------------- |
| GET    | `/api/cart`           | Bearer | Get current user's cart |
| POST   | `/api/cart/items`     | Bearer | Add item to cart        |
| PUT    | `/api/cart/items/:id` | Bearer | Update item quantity    |
| DELETE | `/api/cart/items/:id` | Bearer | Remove item from cart   |

**Get Cart** — `GET /api/cart`

```http
GET http://localhost:3000/api/cart
Authorization: Bearer {{token}}
```

Response:

```json
{
  "items": [
    {
      "id": "cart-item-uuid",
      "productId": "product-uuid",
      "quantity": 2,
      "product": { "name": "...", "price": 79.99 },
      "total": 159.98
    }
  ],
  "totalItems": 1,
  "cartTotal": 159.98
}
```

**Add to Cart** — `POST /api/cart/items`

```http
POST http://localhost:3000/api/cart/items
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "productId": "{{productId}}",
  "quantity": 2
}
```

**Update Quantity** — `PUT /api/cart/items/:id`

```http
PUT http://localhost:3000/api/cart/items/{{cartItemId}}
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "quantity": 5
}
```

**Remove from Cart** — `DELETE /api/cart/items/:id`

```http
DELETE http://localhost:3000/api/cart/items/{{cartItemId}}
Authorization: Bearer {{token}}
```

---

### Orders

All order endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint                 | Auth   | Description                       |
| ------ | ------------------------ | ------ | --------------------------------- |
| POST   | `/api/orders`            | Bearer | Create order from cart            |
| GET    | `/api/orders`            | Bearer | List orders (own; admin sees all) |
| GET    | `/api/orders/:id`        | Bearer | Get order details                 |
| PUT    | `/api/orders/:id/status` | Admin  | Update order status               |

**Create Order** — `POST /api/orders`

```http
POST http://localhost:3000/api/orders
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "shippingAddress": "123 Main St, City, Country"
}
```

Creates order from current cart, decreases product stock, clears cart.

Response `201`:

```json
{
  "id": "order-uuid",
  "userId": "user-uuid",
  "status": "pending",
  "items": [...],
  "total": 159.98,
  "shippingAddress": "123 Main St, City, Country",
  "createdAt": "..."
}
```

**Get Orders** — `GET /api/orders`

```http
GET http://localhost:3000/api/orders
Authorization: Bearer {{token}}
```

**Get Order by ID** — `GET /api/orders/:id`

```http
GET http://localhost:3000/api/orders/{{orderId}}
Authorization: Bearer {{token}}
```

**Update Order Status** — `PUT /api/orders/:id/status` (admin only)

```http
PUT http://localhost:3000/api/orders/{{orderId}}/status
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "status": "shipped"
}
```

Allowed statuses: `pending`, `processing`, `shipped`, `delivered`, `cancelled`

---

### Search

| Method | Endpoint            | Auth | Description                         |
| ------ | ------------------- | ---- | ----------------------------------- |
| GET    | `/api/search?q=...` | —    | Search products by name/description |

**Search Products** — `GET /api/search`

```http
GET http://localhost:3000/api/search?q=keyboard
```

**Search with filters:**

```http
GET http://localhost:3000/api/search?q=wireless&categoryId={{categoryId}}&page=1&limit=5
```

---

## HTTP Status Codes

| Code | Meaning                              |
| ---- | ------------------------------------ |
| 200  | Success                              |
| 201  | Created                              |
| 204  | Deleted (no content)                 |
| 400  | Bad request / validation error       |
| 401  | Unauthorized (no/invalid token)      |
| 403  | Forbidden (insufficient permissions) |
| 404  | Not found                            |
| 409  | Conflict (e.g. email already exists) |
| 500  | Internal server error                |

---

## Authentication

All protected endpoints require the `Authorization` header:

```
Authorization: Bearer <token>
```

Token is obtained via `POST /api/auth/login` or `POST /api/auth/register`.

**Admin-only** endpoints (marked as "Admin") require a user with `role: "admin"`.  
Regular users trying to access admin endpoints will receive `403 Forbidden`.

---

## Test Helpers

### Reset Store

```http
POST http://localhost:3000/api/reset
```

Resets all data to initial seed state. Use in `beforeEach`/`beforeAll` hooks.

### Quick Login (get token)

```http
### Admin login
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@store.com",
  "password": "admin123"
}

### Regular user login
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Health Check

```http
GET http://localhost:3000/api/health
```
