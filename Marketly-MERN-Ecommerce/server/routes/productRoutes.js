import { Router } from 'express';
import {
  getProducts, getCategories, getProduct, createProduct, updateProduct, deleteProduct, addReview, getRelatedProducts,
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

router.route('/').get(getProducts).post(protect, admin, createProduct);
router.get('/categories', getCategories);
router
  .route('/:id')
  .get(getProduct)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);
router.get('/:id/related', getRelatedProducts);
router.post('/:id/reviews', protect, addReview);

export default router;
