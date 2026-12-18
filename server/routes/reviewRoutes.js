import express from 'express';
import {
  createReview,
  getWorkerReviews,
  getMyReviews,
  replyToReview
} from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('customer'), createReview);
router.get('/my', protect, getMyReviews);
router.get('/worker/:workerId', getWorkerReviews);
router.patch('/:id/reply', protect, authorize('worker'), replyToReview);

export default router;
