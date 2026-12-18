import express from 'express';
import {
  submitQuotation,
  updateQuotation,
  getMyQuotations,
  getBookingQuotations,
  respondToQuotation
} from '../controllers/quotationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('worker'), submitQuotation);
router.get('/my', protect, authorize('worker'), getMyQuotations);
router.put('/:id', protect, authorize('worker'), updateQuotation);
router.get('/booking/:bookingId', protect, getBookingQuotations);
router.patch('/:id/respond', protect, authorize('customer'), respondToQuotation);

export default router;
