import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not signed in'));
  }
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) throw new Error('User no longer exists');
    next();
  } catch {
    res.status(401);
    next(new Error('Session expired. Please sign in again'));
  }
};

export const admin = (req, res, next) => {
  if (req.user?.isAdmin) return next();
  res.status(403);
  next(new Error('Admin access required'));
};
