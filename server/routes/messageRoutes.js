import express from 'express';
import {
  getConversations,
  getBookingMessages,
  sendMessage
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/conversations', protect, getConversations);
router.get('/:bookingId', protect, getBookingMessages);
router.post('/:bookingId', protect, sendMessage);

export default router;
