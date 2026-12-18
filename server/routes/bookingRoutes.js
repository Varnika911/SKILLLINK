import express from 'express';
import {
  createBooking,
  getCustomerDashboard,
  getBookings,
  getBookingById,
  updateBookingStatus
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/customer-dashboard', protect, authorize('customer'), getCustomerDashboard);
router.post('/', protect, authorize('customer'), createBooking);
router.get('/', protect, getBookings);
router.get('/:id', protect, getBookingById);
router.patch('/:id/status', protect, updateBookingStatus);

export default router;
