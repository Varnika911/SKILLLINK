import express from 'express';
import {
  discoverWorkers,
  getWorkerById,
  getMyWorkerProfile,
  updateMyWorkerProfile,
  uploadVerificationDocument,
  deleteVerificationDocument,
  getWorkerDashboard,
  getAvailableJobs,
  getWorkerEarnings
} from '../controllers/workerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { setUploadFolder, upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Worker authenticated routes (defined before /:id)
router.get('/me/profile', protect, authorize('worker'), getMyWorkerProfile);
router.put('/me/profile', protect, authorize('worker'), updateMyWorkerProfile);
router.post(
  '/me/documents',
  protect,
  authorize('worker'),
  setUploadFolder('documents'),
  upload.single('document'),
  uploadVerificationDocument
);
router.delete('/me/documents/:docId', protect, authorize('worker'), deleteVerificationDocument);
router.get('/me/dashboard', protect, authorize('worker'), getWorkerDashboard);
router.get('/me/jobs', protect, authorize('worker'), getAvailableJobs);
router.get('/me/earnings', protect, authorize('worker'), getWorkerEarnings);

// Public worker discovery & profile
router.get('/', discoverWorkers);
router.get('/:id', getWorkerById);

export default router;