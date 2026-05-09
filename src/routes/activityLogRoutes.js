import express from 'express';
import { getAllLogs } from '../controllers/activityLogController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllLogs);

export default router;
