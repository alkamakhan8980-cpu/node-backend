import express from 'express';
import { getAllIpdRecords, admitPatient, dischargePatient, updateIpdRecord, deleteIpdRecord } from '../controllers/ipdController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllIpdRecords);
router.post('/admit', protect, admitPatient);
router.put('/discharge/:id', protect, dischargePatient);
router.put('/:id', protect, updateIpdRecord);
router.delete('/:id', protect, deleteIpdRecord);

export default router;
