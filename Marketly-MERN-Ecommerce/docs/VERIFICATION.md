# Verification and interview guide

## What was verified in this revision

- Node.js v22.16.0: 13/13 dependency-free rule tests passed.
- All server JavaScript files passed `node --check`.
- Dependency installation, frontend build, MongoDB transactions and browser behavior were not run: the build environment could not resolve registry.npmjs.org and had no running MongoDB replica set. GitHub Actions is configured but has not yet run.

## Manual integration checklist

Use a new disposable development database with fictional data. Run `npm run install-all`, configure the environment, seed and start the app as described in the README.

- [ ] Run `npm test` and `npm run build`.
- [ ] Register a shopper, sign in, browse, search, filter and paginate.
- [ ] Open a product; related suggestions exclude the current product, match its category and are in stock.
- [ ] Add products to cart and place a demo COD order; verify the server-calculated total and stock change.
- [ ] In two shopper sessions, attempt to buy the last available unit at the same time; exactly one order should succeed and stock must not be negative.
- [ ] Submit an order containing one unavailable item and one available item; verify no stock is decremented for either when the transaction fails.
- [ ] Sign in as admin and cancel a processing order; stock should be restored once. Repeat cancellation; stock should not change again.
- [ ] Advance another order from Processing to Shipped to Delivered. Confirm terminal statuses cannot reopen.
- [ ] Confirm a shopper cannot open another shopper's order or admin API.
- [ ] Submit two simultaneous reviews by the same user on one product; verify only one is saved.
- [ ] Run seed again and confirm existing orders, users and product stock remain unchanged.
- [ ] Review GitHub Actions output after upload. Do not claim unrun tests have passed.

## Interview topics

1. Explain the journey from React to Express to MongoDB when placing an order.
2. Why are prices recomputed on the server, instead of accepted from the browser?
3. Explain atomic transactions and the conditional stock decrement. Why is a MongoDB replica set required?
4. How do JWTs, bcrypt and role checks work? What are the limitations of local storage for tokens?
5. Why must product edits use an allowlist? What does query validation prevent?
6. What happens when an order is cancelled twice? Why do terminal order states matter?
7. Explain how related products are selected and how this differs from machine learning.
8. What did the unit tests verify, and what needs live integration tests?

For a resume, describe only the features you have verified and the changes you personally implemented or can explain. Keep a separate Git commit for improvements you make yourself.
