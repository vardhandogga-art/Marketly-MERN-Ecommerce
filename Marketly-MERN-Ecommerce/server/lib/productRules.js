import { HttpError } from './orderRules.js';
const bad = (message) => { throw new HttpError(400, message); };
const text = (value, name, max, required = false) => {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) bad(`Invalid ${name}`);
  return value.trim();
};
export function productFields(body = {}, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) bad('Invalid product payload');
  const result = {};
  for (const [name, max, required] of [['name', 160, true], ['description', 5000, true], ['category', 80, true], ['brand', 80, false], ['image', 2048, false]]) {
    if (body[name] !== undefined || (!partial && required)) result[name] = text(body[name], name, max, required);
  }
  if (result.image && !/^https?:\/\//i.test(result.image)) bad('Image must use an HTTP or HTTPS URL');
  for (const name of ['price', 'countInStock']) {
    if (body[name] === undefined && partial) continue;
    const value = body[name];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1000000) bad(`Invalid ${name}`);
    if (name === 'countInStock' && !Number.isSafeInteger(value)) bad('Stock must be an integer');
    result[name] = name === 'price' ? Math.round(value * 100) / 100 : value;
  }
  return result;
}
export function productQuery(query = {}) {
  const integer = (key, fallback, max) => {
    if (query[key] === undefined) return fallback;
    if (typeof query[key] !== 'string' || !/^\d+$/.test(query[key])) bad(`Invalid ${key}`);
    const n = Number(query[key]);
    if (!Number.isSafeInteger(n) || n < 1 || n > max) bad(`Invalid ${key}`);
    return n;
  };
  const filter = {};
  if (query.keyword) filter.$text = { $search: text(query.keyword, 'keyword', 200) };
  if (query.category && query.category !== 'All') filter.category = text(query.category, 'category', 80);
  for (const [key, op] of [['minPrice', '$gte'], ['maxPrice', '$lte']]) {
    if (query[key] === undefined || query[key] === '') continue;
    if (typeof query[key] !== 'string' || !/^\d+(\.\d+)?$/.test(query[key]) || !Number.isFinite(Number(query[key]))) bad(`Invalid ${key}`);
    (filter.price ||= {})[op] = Number(query[key]);
  }
  if (filter.price?.$gte > filter.price?.$lte) bad('Minimum price cannot exceed maximum price');
  const sorts = { newest: { createdAt: -1, _id: -1 }, 'price-asc': { price: 1, _id: 1 }, 'price-desc': { price: -1, _id: 1 }, rating: { rating: -1, _id: 1 } };
  const sort = query.sort ?? 'newest';
  if (typeof sort !== 'string' || !Object.hasOwn(sorts, sort)) bad('Invalid sort');
  return { filter, page: integer('page', 1, 10000), limit: integer('limit', 8, 50), sort: sorts[sort] };
}
