import { Router } from 'express';
import {
  createOrder, getMyOrders, getOrder, getAllOrders, updateOrderStatus, getStats,
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

router.route('/').post(protect, createOrder).get(protect, admin, getAllOrders);
router.get('/mine', protect, getMyOrders);
router.get('/stats', protect, admin, getStats);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, admin, updateOrderStatus);

export default router;
