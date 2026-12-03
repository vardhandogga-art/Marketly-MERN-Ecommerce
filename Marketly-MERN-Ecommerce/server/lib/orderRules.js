export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const reject = (message) => { throw new HttpError(400, message); };
export const statusOptions = {
  Processing: ['Processing', 'Shipped', 'Cancelled'],
  Shipped: ['Shipped', 'Delivered'],
  Delivered: ['Delivered'],
  Cancelled: ['Cancelled'],
};

export function validateCheckout(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) reject('Invalid checkout payload');
  const { items, shippingAddress, paymentMethod } = body;
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) reject('Cart must contain 1–50 items');
  const seen = new Set();
  const cleanItems = items.map((item) => {
    if (!item || typeof item.product !== 'string' || !/^[a-f0-9]{24}$/i.test(item.product)) reject('Invalid product ID');
    const product = item.product.toLowerCase();
    if (seen.has(product)) reject('Duplicate product in cart');
    seen.add(product);
    if (!Number.isSafeInteger(item.qty) || item.qty < 1 || item.qty > 100) reject('Quantity must be an integer from 1 to 100');
    return { product, qty: item.qty };
  });
  if (!['COD', 'Card (demo)'].includes(paymentMethod)) reject('Invalid payment method');
  const address = {};
  for (const field of ['fullName', 'address', 'city', 'postalCode', 'country']) {
    const value = shippingAddress?.[field];
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 200) reject(`Invalid shipping field: ${field}`);
    address[field] = value.trim();
  }
  return { items: cleanItems, shippingAddress: address, paymentMethod };
}

export function calculateTotals(items) {
  const cents = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.qty, 0);
  const shipping = cents > 10000 ? 0 : 999;
  const tax = Math.round(cents * 0.08);
  return { itemsPrice: cents / 100, shippingPrice: shipping / 100, taxPrice: tax / 100, totalPrice: (cents + shipping + tax) / 100 };
}

export function assertTransition(current, next) {
  if (!statusOptions[current]?.includes(next)) throw new HttpError(409, 'Invalid order status transition');
}
