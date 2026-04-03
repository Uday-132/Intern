import { Router } from 'express';
import {
  getSummaryStats,
  getCategoryTotals,
  getRecentActivity,
} from '../controllers/dashboard.controller';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

// All authenticated roles (VIEWER, ANALYST, ADMIN) can access dashboards
router.get('/summary', getSummaryStats);
router.get('/categories', getCategoryTotals);
router.get('/recent', getRecentActivity);

export default router;
