import express from 'express';
import {
  getAdminDashboard,
  getUsers,
  updateUserStatus,
  getWorkerVerifications,
  verifyWorker,
  getReportsAndAnalytics
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/workers/verifications', getWorkerVerifications);
router.patch('/workers/:id/verify', verifyWorker);
router.get('/reports', getReportsAndAnalytics);

export default router;
