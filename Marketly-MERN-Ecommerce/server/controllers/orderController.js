import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

import mongoose from 'mongoose';
import { HttpError, validateCheckout, calculateTotals, assertTransition } from '../lib/orderRules.js';

// A transaction commits stock and order together; MongoDB must support transactions.
export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = validateCheckout(req.body);
    const order = await mongoose.connection.transaction(async (session) => {
      const orderItems = [];
      // Stable order reduces conflicts when carts overlap.
      for (const item of [...items].sort((a, b) => a.product.localeCompare(b.product))) {
        const product = await Product.findOneAndUpdate(
          { _id: item.product, countInStock: { $gte: item.qty } },
          { $inc: { countInStock: -item.qty } },
          { session, new: true }
        );
        if (!product) throw new HttpError(409, 'A product is unavailable or has insufficient stock');
        orderItems.push({ product: product._id, name: product.name, image: product.image, price: product.price, qty: item.qty });
      }
      const isCard = paymentMethod === 'Card (demo)';
      const [created] = await Order.create([{
        user: req.user._id, items: orderItems, shippingAddress, paymentMethod,
        ...calculateTotals(orderItems), isPaid: isCard, paidAt: isCard ? new Date() : undefined,
      }], { session });
      return created;
    });
    res.status(201).json(order);
  } catch (err) { next(err); }
};

export const getMyOrders = async (req, res, next) => {
  try {
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
};

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }
    if (!req.user.isAdmin && !order.user._id.equals(req.user._id)) {
      res.status(403);
      throw new Error('You cannot view this order');
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
};

// ---- admin ----
export const getAllOrders = async (req, res, next) => {
  try {
    res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const result = await mongoose.connection.transaction(async (session) => {
      const order = await Order.findById(req.params.id).session(session);
      if (!order) throw new HttpError(404, 'Order not found');
      const status = req.body.status;
      assertTransition(order.status, status);
      if (order.status === status) return order;
      if (status === 'Cancelled') {
        for (const item of order.items) {
          // Deleted products are not recreated; existing stock is restored once.
          await Product.updateOne({ _id: item.product }, { $inc: { countInStock: item.qty } }, { session });
        }
        // No real payment or refund takes place in this demo.
        order.isPaid = false;
        order.paidAt = undefined;
      }
      order.status = status;
      if (status === 'Delivered') {
        order.deliveredAt = new Date();
        if (!order.isPaid) { order.isPaid = true; order.paidAt = new Date(); }
      }
      return order.save({ session });
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const [users, products, orders, revenueAgg, recent] = await Promise.all([
      User.countDocuments({ isAdmin: false }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { isPaid: true, status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name'),
    ]);
    res.json({ users, products, orders, revenue: revenueAgg[0]?.total || 0, recent });
  } catch (err) {
    next(err);
  }
};
