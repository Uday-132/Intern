import { Router } from 'express';
import {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} from '../controllers/finance.controller';
import { authenticate } from '../middlewares/auth';
import { requireRoles } from '../middlewares/rbac';

const router = Router();

router.use(authenticate);

// Analyst and Admin can read
router.get('/', requireRoles(['ANALYST', 'ADMIN']), getRecords);
router.get('/:id', requireRoles(['ANALYST', 'ADMIN']), getRecordById);

// Only Admin can modify
router.post('/', requireRoles(['ADMIN']), createRecord);
router.patch('/:id', requireRoles(['ADMIN']), updateRecord);
router.delete('/:id', requireRoles(['ADMIN']), deleteRecord);

export default router;
