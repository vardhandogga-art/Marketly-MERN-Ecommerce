import { Types } from 'mongoose';
import Product from '../models/Product.js';
import { productFields, productQuery } from '../lib/productRules.js';
import { HttpError } from '../lib/orderRules.js';

// GET /api/products?keyword=&category=&minPrice=&maxPrice=&sort=&page=&limit=
export const getProducts = async (req, res, next) => {
  try {
    const { filter, page, limit, sort } = productQuery(req.query);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    res.json(await Product.distinct('category'));
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(productFields(req.body));
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { $set: productFields(req.body, true) }, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

export const addReview = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    const { rating, comment = '' } = req.body;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || typeof comment !== 'string' || comment.length > 1000) {
      throw new HttpError(400, 'Rating must be 1–5 and review at most 1000 characters');
    }
    // Atomic update prevents duplicate reviews even for simultaneous requests.
    const updated = await Product.findOneAndUpdate(
      { _id: product._id, 'reviews.user': { $ne: req.user._id } },
      [
        { $set: { reviews: { $concatArrays: ['$reviews', [{ $literal: { _id: new Types.ObjectId(), user: req.user._id, name: req.user.name, rating, comment: comment.trim(), createdAt: new Date(), updatedAt: new Date() } }]] } } },
        { $set: { numReviews: { $size: '$reviews' }, rating: { $avg: '$reviews.rating' } } },
      ], { new: true }
    );
    if (!updated) throw new HttpError(409, 'You have already reviewed this product or it was removed');
    res.status(201).json({ message: 'Review added' });
  } catch (err) {
    next(err);
  }
};

// Explainable recommendations: same category, available stock, rating then recency.
export const getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).select('category');
    if (!product) throw new HttpError(404, 'Product not found');
    const related = await Product.find({ _id: { $ne: product._id }, category: product.category, countInStock: { $gt: 0 } })
      .sort({ rating: -1, createdAt: -1, _id: 1 }).limit(4);
    res.json(related);
  } catch (err) { next(err); }
};
