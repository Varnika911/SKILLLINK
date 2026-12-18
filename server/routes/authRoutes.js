import express from 'express';
import {
  registerCustomer,
  registerWorker,
  loginUser,
  getUserProfile,
  updateProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';
import { setUploadFolder, upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/register/customer', authLimiter, registerCustomer);
router.post('/register/worker', authLimiter, registerWorker);
router.post('/register', authLimiter, registerCustomer);
router.post('/login', authLimiter, loginUser);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, setUploadFolder('avatars'), upload.single('avatar'), updateProfile);

export default router;
