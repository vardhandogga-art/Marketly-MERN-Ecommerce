import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, getProfile, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').isString().bail().trim().isLength({ min: 1, max: 100 }).withMessage('Name is required'),
    body('email').isString().bail().trim().isEmail().withMessage('Enter a valid email'),
    body('password').isString().bail().custom((value) => Buffer.byteLength(value, 'utf8') >= 8 && Buffer.byteLength(value, 'utf8') <= 72).withMessage('Password must contain 8–72 UTF-8 bytes'),
  ],
  validate,
  register
);
router.post(
  '/login',
  [
    body('email').isString().bail().trim().isEmail().withMessage('Enter a valid email'),
    body('password').isString().bail().notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);
router.route('/profile').get(protect, getProfile).put(protect, [
  body('name').optional().isString().bail().trim().isLength({ min: 1, max: 100 }),
  body('email').optional().isString().bail().trim().isEmail(),
  body('password').optional().isString().bail().custom((value) => Buffer.byteLength(value, 'utf8') >= 8 && Buffer.byteLength(value, 'utf8') <= 72),
], validate, updateProfile);

export default router;
