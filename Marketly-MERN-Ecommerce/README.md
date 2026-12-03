# Marketly: MERN E-Commerce Platform

A full-stack e-commerce portfolio project built with **MongoDB, Express, React and Node.js**. Version 1.1 improves input validation, inventory consistency, setup safety, and automated checks. Payments are simulated; do not use the app to process real orders or card details.

![Node.js](https://img.shields.io/badge/Node.js-22+-339933) ![React](https://img.shields.io/badge/React-18-61DAFB) ![MongoDB](https://img.shields.io/badge/MongoDB-replica%20set-47A248)

## Features

**Shoppers**
- Browse products with search, category filter, price range, sorting and pagination
- Product pages with stock status, star reviews and related-product suggestions
- Persistent shopping cart (saved in the browser)
- Register / sign in (JWT authentication, bcrypt-hashed passwords)
- Checkout with shipping address and payment choice (pay on delivery, or a demo card option)
- Order history and order detail pages

**Admins**
- Dashboard with simulated paid revenue, order, product and shopper counts
- Create, edit and delete products
- View all orders and update their status (Processing, Shipped, Delivered, Cancelled)

**Backend**
- REST API with role-based route protection (`protect`, `admin` middleware)
- Order totals, demo tax and shipping are calculated on the server in integer cents; a transaction commits the order and stock changes together
- Cancellation restores stock once for products that still exist; shipped and delivered orders cannot be cancelled
- Strict cart and product input validation; atomic duplicate-review prevention
- Non-destructive sample catalog seed, with administrator credentials supplied locally
- 13 unit tests and GitHub Actions workflow for tests, syntax checks and frontend build
- Input validation (`express-validator`) and a central error handler

## Tech stack

| Layer    | Tools |
|----------|-------|
| Database | MongoDB, Mongoose |
| Backend  | Node.js, Express, JWT, bcryptjs |
| Frontend | React 18, React Router 6, Axios, Vite |

## Project structure

```
mern-ecommerce/
├── .github/workflows/ Automated checks
├── server/            Express API
│   ├── config/        database connection
│   ├── models/        User, Product, Order
│   ├── controllers/   business logic
│   ├── routes/        auth, products, orders
│   ├── middleware/    auth, validation, errors
│   ├── lib/           validation and business rules
│   ├── test/          Node.js unit tests
│   └── seed.js        non-destructive sample data
└── client/            React app (Vite)
    └── src/
        ├── components/  Navbar, ProductCard, Rating, Pagination, ProtectedRoute
        ├── context/     AuthContext, CartContext
        └── pages/       shop, cart, checkout, orders, admin/
```

## Getting started

**Prerequisites:** Node.js 22 or newer, npm, and a MongoDB replica set (e.g. an Atlas development cluster). A standalone local MongoDB server does not support the checkout transactions used here. Use a dedicated development database, not production data.

From the project root:

```bash
npm run install-all
```

Copy the server configuration template. In Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

On macOS/Linux: `cp server/.env.example server/.env`.

Edit `server/.env` in VS Code:

| Setting | Value |
|---|---|
| `MONGO_URI` | Your development replica-set connection string (e.g. from Atlas) |
| `JWT_SECRET` | A unique random secret, at least 32 characters |
| `SEED_ADMIN_EMAIL` | An email for your local test administrator |
| `SEED_ADMIN_PASSWORD` | A unique password, 12–72 UTF-8 bytes |
| `CLIENT_URL` | `http://localhost:5173` for local development |

Generate a random JWT secret locally using:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Never commit the resulting secret, your connection string, or your real `.env` file.

For an Atlas cluster, configure a database user, allow your own IP address in the network access settings, and use the connection string from Atlas. Choose a new development database such as `marketly`. Do not allow unrestricted network access just for convenience.

```bash
npm run seed
npm run dev
```

Open http://localhost:5173. API health: http://localhost:5000/api/health.

The seed inserts 16 example products and an admin if they do not already exist; it no longer deletes orders or users. Sign in with your locally configured admin account. Create a separate shopper account through registration. The demo catalog uses remote placeholder images; replace them with properly licensed product photos before presenting a polished demo. Do not enter actual payment card details or real customer information.

## Testing

```bash
npm test       # 13 unit tests, no database needed
npm run build  # compile the React app after installing dependencies
```

The unit tests cover checkout validation, price totals, order state transitions, product field allowlisting, and query parsing. GitHub Actions runs the unit tests and attempts a frontend build and server syntax checks on each push or pull request. No workflow result is claimed until it has run in your repository.

For manual integration testing with a disposable development database, follow [the verification checklist](docs/VERIFICATION.md).

## Related-product feature

The API suggests up to four available products from the same category, excluding the current item, ranked by rating and then recency. This is an explainable, rule-based recommender, not a trained AI/ML system. It requires no personal tracking or model service.

## API overview

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/api/auth/register` | public | create account |
| POST | `/api/auth/login` | public | sign in, returns JWT |
| GET/PUT | `/api/auth/profile` | user | view / update profile |
| GET | `/api/products` | public | list (`keyword`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`) |
| GET | `/api/products/categories` | public | category list |
| GET | `/api/products/:id` | public | product detail |
| GET | `/api/products/:id/related` | public | related products |
| POST | `/api/products/:id/reviews` | user | add review |
| POST/PUT/DELETE | `/api/products[/:id]` | admin | manage products |
| POST | `/api/orders` | user | place order |
| GET | `/api/orders/mine` | user | my orders |
| GET | `/api/orders/:id` | owner/admin | order detail |
| GET | `/api/orders` | admin | all orders |
| PUT | `/api/orders/:id/status` | admin | update status |
| GET | `/api/orders/stats` | admin | dashboard numbers |

## Deployment notes and limitations

This project is a local portfolio demo, not a production store. To deploy the frontend separately, set `VITE_API_URL` to the HTTPS API base (ending in `/api`), set the server's `CLIENT_URL` to the frontend origin, and use a replica-set database. For client-side routing, configure the hosting provider to serve `index.html` for frontend paths.

Before any public deployment: add robust login rate limiting, use a hardened session strategy (the original JWT implementation uses browser local storage), review dependencies, add integration and end-to-end tests, enforce HTTPS, protect database credentials, and implement order idempotency. Administrative stock edits should be coordinated with inventory changes in a production system. There is no real payment or refund service. All displayed tax and shipping amounts are demonstration rules, not jurisdiction-specific tax calculations.

## Learning and contribution ideas

- Write integration tests for concurrent checkout and cancellation.
- Add a content-based recommendation model using product text and evaluate it.
- Add an inventory audit trail and search analytics.
- Add your own screenshot after running the site and explain your individual contributions in the README.

## License

The original project metadata and README identify MIT as the intended license. Confirm that you have rights to publish the supplied code and add the appropriate license and attribution before making the repository public.
