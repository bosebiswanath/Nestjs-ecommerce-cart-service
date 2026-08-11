# Cart Service

Cart Service is an e-commerce microservice responsible for managing a user's shopping cart.

It is built with **NestJS**, **MongoDB**, **JWT Authentication**, and communicates with the **Product Service** using either **HTTP or gRPC**.

---

## Features

* Add product variant to cart
* Get authenticated user's cart
* Update cart item quantity
* Remove item from cart
* Clear cart
* Product and variant validation
* Stock validation
* Automatic subtotal calculation
* Automatic cart total calculation
* JWT authentication
* Swagger API documentation
* Product Service communication through HTTP/gRPC
* Configurable Product Service transport
* MongoDB persistence
* DTO validation
* Unit testing support

---

# Architecture

```text
                         ┌──────────────────────┐
                         │       Client         │
                         │  Web / Mobile / API  │
                         └──────────┬───────────┘
                                    │
                                    │ JWT
                                    ▼
                         ┌──────────────────────┐
                         │     Cart Service     │
                         │      NestJS API      │
                         └──────────┬───────────┘
                                    │
                         ┌──────────┴───────────┐
                         │                      │
                         ▼                      ▼
                ┌─────────────────┐    ┌─────────────────┐
                │     MongoDB     │    │ Product Service │
                │   Cart Database │    │                 │
                └─────────────────┘    └────────┬────────┘
                                                 │
                                      ┌──────────┴──────────┐
                                      │                     │
                                      ▼                     ▼
                                    HTTP                  gRPC
```

---

# Technology Stack

| Technology      | Purpose                    |
| --------------- | -------------------------- |
| Node.js         | Runtime                    |
| NestJS          | Backend framework          |
| TypeScript      | Programming language       |
| MongoDB         | Cart persistence           |
| Mongoose        | MongoDB ODM                |
| JWT             | Authentication             |
| Passport JWT    | JWT validation             |
| Axios           | HTTP communication         |
| gRPC            | Microservice communication |
| RxJS            | gRPC Observable handling   |
| Swagger         | API documentation          |
| Jest            | Unit testing               |
| class-validator | DTO validation             |

---

# Project Structure

```text
cart-service/
│
├── src/
│   │
│   ├── cart/
│   │   ├── clients/
│   │   │   ├── grpc-product-api.service.ts
│   │   │   ├── http-product-api.service.ts
│   │   │   ├── product-api.interface.ts
│   │   │   └── product-api.token.ts
│   │   │
│   │   ├── dto/
│   │   │   ├── add-to-cart.dto.ts
│   │   │   └── update-cart-item.dto.ts
│   │   │
│   │   ├── schemas/
│   │   │   └── cart.schema.ts
│   │   │
│   │   ├── cart.controller.ts
│   │   ├── cart.service.ts
│   │   ├── cart.service.spec.ts
│   │   └── cart.controller.spec.ts
│   │
│   ├── auth/
│   │   ├── jwt.strategy.ts
│   │   ├── jwt-auth.guard.ts
│   │   └── current-user.decorator.ts
│   │
│   ├── common/
│   │   ├── filters/
│   │   └── interceptors/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── proto/
│   └── product.proto
│
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

> In this project, the shared `proto` directory is located at the parent/root level alongside the service directories.

---

# Cart Data Model

A cart belongs to one user.

```text
Cart
│
├── userId
├── items[]
│   ├── productId
│   ├── sku
│   ├── name
│   ├── color
│   ├── size
│   ├── image
│   ├── price
│   ├── quantity
│   └── subtotal
│
├── totalItems
├── totalAmount
├── status
├── createdAt
└── updatedAt
```

---

# Cart Item

Each cart item represents a specific **product variant**.

For example:

```json
{
  "productId": "6a6d951ef094e3f3477e9162",
  "sku": "NIKE-RS-BLK-8",
  "name": "Nike Running Shoe",
  "color": "Black",
  "size": "8",
  "image": "shoe.jpg",
  "price": 4500,
  "quantity": 2,
  "subtotal": 9000
}
```

The SKU identifies the exact product variant.

---

# Environment Variables

Create a `.env` file:

```env
PORT=3004

MONGO_URI=mongodb://localhost:27017/cart-service

JWT_SECRET=your_super_secret_key

PRODUCT_SERVICE_TRANSPORT=grpc

PRODUCT_SERVICE_URL=http://localhost:3002

GRPC_PRODUCT_HOST=localhost
GRPC_PRODUCT_PORT=50052
```

## Environment Variables

| Variable                    | Description                 |
| --------------------------- | --------------------------- |
| `PORT`                      | Cart Service HTTP port      |
| `MONGO_URI`                 | MongoDB connection          |
| `JWT_SECRET`                | Secret used to validate JWT |
| `PRODUCT_SERVICE_TRANSPORT` | `http` or `grpc`            |
| `PRODUCT_SERVICE_URL`       | Product Service HTTP URL    |
| `GRPC_PRODUCT_HOST`         | Product gRPC host           |
| `GRPC_PRODUCT_PORT`         | Product gRPC port           |

---

# Authentication

Cart APIs are protected using JWT.

The client must send:

```http
Authorization: Bearer <access_token>
```

The JWT payload contains:

```json
{
  "sub": "USER_ID",
  "email": "user@example.com",
  "roles": [
    "CUSTOMER"
  ]
}
```

The Cart Service extracts the user ID from:

```text
payload.sub
```

The controller uses the authenticated user:

```typescript
@CurrentUser() user
```

and passes:

```typescript
user.userId
```

to the Cart Service.

---

# Important JWT Requirement

The Auth Service must generate the JWT with the user's ID as `sub`.

```typescript
const payload = {
  sub: user._id || user.id,
  email: user.email,
  roles: user.roles,
};

return this.jwtService.sign(payload);
```

The Cart Service and Auth Service must use the same:

```env
JWT_SECRET
```

---

# API Endpoints

Base URL:

```text
http://localhost:3004/api
```

---

## 1. Add Product to Cart

```http
POST /cart
```

### Authorization

Required.

```http
Authorization: Bearer <JWT>
```

### Request

```json
{
  "productId": "6a6d951ef094e3f3477e9162",
  "sku": "NIKE-RS-BLK-8",
  "quantity": 2
}
```

### Example

```bash
curl -X POST \
  http://localhost:3004/api/cart \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "6a6d951ef094e3f3477e9162",
    "sku": "NIKE-RS-BLK-8",
    "quantity": 2
  }'
```

### Validation

The Cart Service checks:

1. Product exists.
2. Variant exists.
3. SKU exists.
4. Variant is available.
5. Requested quantity is available in stock.

---

# 2. Get Cart

```http
GET /cart
```

The authenticated user's ID comes from the JWT.

```http
Authorization: Bearer <JWT>
```

The client does not need to send the `userId`.

---

# 3. Update Cart Quantity

```http
PATCH /cart
```

Example request:

```json
{
  "productId": "6a6d951ef094e3f3477e9162",
  "sku": "NIKE-RS-BLK-8",
  "quantity": 3
}
```

The Cart Service recalculates:

```text
subtotal = price × quantity
```

and then recalculates:

```text
totalItems
totalAmount
```

---

# 4. Remove Cart Item

```http
DELETE /cart/:productId/:sku
```

Example:

```http
DELETE /cart/6a6d951ef094e3f3477e9162/NIKE-RS-BLK-8
```

The authenticated user's ID is obtained from the JWT.

---

# 5. Clear Cart

```http
DELETE /cart
```

This removes all items from the authenticated user's cart.

---

# Product Service Communication

The Cart Service needs product information when adding an item.

It communicates with the Product Service through an abstraction:

```typescript
IProductApiService
```

The actual implementation can be:

```text
HTTP
```

or:

```text
gRPC
```

---

# Transport Configuration

The transport is controlled by:

```env
PRODUCT_SERVICE_TRANSPORT=grpc
```

For HTTP:

```env
PRODUCT_SERVICE_TRANSPORT=http
```

For gRPC:

```env
PRODUCT_SERVICE_TRANSPORT=grpc
```

This allows the Cart Service to switch communication mechanisms without changing the Cart business logic.

---

# Product Service gRPC

The Cart Service uses:

```text
product.proto
```

The Product Service exposes:

```text
ProductService
```

with:

```text
GetProductById
```

The request contains:

```json
{
  "productId": "PRODUCT_ID"
}
```

The response contains product information including variants.

---

# Add to Cart Flow

```text
Client
  │
  │ POST /cart
  │ JWT + productId + sku + quantity
  ▼
Cart Controller
  │
  │ Extract userId from JWT
  ▼
Cart Service
  │
  │ Get product
  ▼
Product Service
  │
  │ Product + variants
  ▼
Cart Service
  │
  ├── Product exists?
  │
  ├── Variant exists?
  │
  ├── Stock available?
  │
  ├── Existing cart item?
  │
  ├── Calculate subtotal
  │
  └── Calculate totals
  │
  ▼
MongoDB
  │
  ▼
Response
```

---

# Cart Calculation

For every item:

```text
subtotal = price × quantity
```

Example:

```text
Price     = ₹4,500
Quantity  = 2

Subtotal = ₹4,500 × 2
         = ₹9,000
```

Cart total:

```text
totalAmount = sum(all item subtotals)
```

Total items:

```text
totalItems = sum(all item quantities)
```

---

# Duplicate Cart Item Handling

The same product variant is identified using:

```text
productId + sku
```

For example:

```text
productId = ABC123
sku       = NIKE-RS-BLK-8
```

If the same variant is added again:

```text
Existing quantity = 2
New quantity      = 3

Final quantity = 5
```

The Cart Service does not create a duplicate cart item.

---

# Stock Validation

Before adding an item:

```text
Requested Quantity <= Variant Stock
```

Example:

```text
Stock     = 10
Requested = 4
```

Allowed.

```text
Stock     = 10
Requested = 15
```

Rejected.

Response:

```text
Insufficient stock.
```

---

# Error Scenarios

The Cart Service handles common errors such as:

### Product not found

```text
Product not found.
```

### Variant not found

```text
Product variant not found.
```

### Insufficient stock

```text
Insufficient stock.
```

### Unauthorized request

```text
401 Unauthorized
```

when JWT is missing or invalid.

---

# Swagger

Swagger is available at:

```text
http://localhost:3004/api/docs
```

Use the **Authorize** button to provide the JWT.

```text
Bearer <access-token>
```

---

# Running the Service

Install dependencies:

```bash
npm install
```

Start development mode:

```bash
npm run start:dev
```

Build:

```bash
npm run build
```

Start production:

```bash
npm run start:prod
```

---

# Testing

Unit tests use Jest.

Run all tests:

```bash
npm test
```

Run Cart Service tests:

```bash
npm test -- cart.service.spec.ts
```

Run controller tests:

```bash
npm test -- cart.controller.spec.ts
```

Run tests with coverage:

```bash
npm run test:cov
```

---

# Unit Test Coverage

The Cart Service should test the following business scenarios:

```text
✓ Service should be defined
✓ Add product successfully
✓ Product not found
✓ Variant not found
✓ Insufficient stock
✓ Add existing item
✓ Create new cart
✓ Get cart
✓ Update quantity
✓ Remove item
✓ Clear cart
```

Controller tests should verify:

```text
✓ addToCart()
✓ getCart()
✓ updateCartItem()
✓ removeItem()
✓ clearCart()
```

---

# Security

The Cart Service uses JWT authentication.

Important security rules:

* Never accept `userId` from the request body for authenticated operations.
* Get the user ID from the JWT.
* Validate JWT expiration.
* Use the same JWT secret between Auth Service and Cart Service.
* Never expose password information through Cart APIs.
* Validate all incoming DTOs.
* Validate product ownership through the authenticated user.

---

# Microservice Architecture

Current system:

```text
                    ┌──────────────┐
                    │    Client    │
                    └───────┬──────┘
                            │
                            ▼
                    ┌──────────────┐
                    │ Auth Service │
                    └───────┬──────┘
                            │
                         JWT
                            │
              ┌─────────────┴──────────────┐
              │                            │
              ▼                            ▼
      ┌──────────────┐             ┌──────────────┐
      │ Product      │◄────gRPC────│ Cart Service │
      │ Service      │             │              │
      └──────────────┘             └──────┬───────┘
                                          │
                                          ▼
                                    ┌────────────┐
                                    │  MongoDB   │
                                    └────────────┘
```

---

# Future Improvements

The Cart Service can later be extended with:

* Redis cart caching
* Cart expiration
* Guest carts
* Merge guest cart with user cart
* Product price revalidation
* Stock reservation
* Coupon support
* Discount calculation
* Tax calculation
* Shipping calculation
* Wishlist integration
* Event-driven communication
* RabbitMQ/Kafka
* Distributed tracing
* Docker
* Kubernetes
* API Gateway
* Rate limiting

---

# Recommended Next Service

After completing and testing the Cart Service, the next major service is:

```text
Order Service
```

The expected flow will be:

```text
Cart
  │
  │ Checkout
  ▼
Order Service
  │
  ├── Validate cart
  ├── Validate product/stock
  ├── Create order
  ├── Calculate total
  ├── Reserve/update stock
  │
  ▼
Payment Service
  │
  ▼
Notification Service
```

The Cart Service therefore becomes an important part of the checkout workflow.
