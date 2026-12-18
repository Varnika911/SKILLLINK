import express from 'express';
import { createDispute, getDisputes, updateDispute } from '../controllers/disputeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { setUploadFolder, upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('customer', 'worker'),
  setUploadFolder('disputes'),
  upload.array('evidence', 4),
  createDispute
);
router.get('/', protect, getDisputes);
router.patch('/:id', protect, authorize('admin'), updateDispute);

export default router;
