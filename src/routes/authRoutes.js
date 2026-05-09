import express from 'express';
import { login, generateSignupOtp, signup, logout, forgotPassword, resetPassword, deleteStaff } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/generate-signup-otp', generateSignupOtp);
router.post('/signup', signup);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.delete('/staff/:id', protect, deleteStaff); // Protecting delete staff route

export default router;
