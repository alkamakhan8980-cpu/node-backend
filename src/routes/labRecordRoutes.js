import express from 'express';
import { getAllLabRecords, createLabRecord, updateLabRecord, deleteLabRecord } from '../controllers/labRecordController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllLabRecords);
router.post('/', protect, createLabRecord);
router.put('/:id', protect, updateLabRecord);
router.delete('/:id', protect, deleteLabRecord);

export default router;
