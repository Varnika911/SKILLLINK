import express from 'express';
import {
  validatePromoCode,
  initiatePayment,
  verifyPayment,
  getPayments,
  getPaymentById
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/validate-promo', protect, authorize('customer'), validatePromoCode);
router.post('/initiate', protect, authorize('customer'), initiatePayment);
router.post('/verify', protect, authorize('customer'), verifyPayment);
router.get('/', protect, getPayments);
router.get('/:id', protect, getPaymentById);

export default router;
