import { Router } from 'express';
import { getUsers, updateUser } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth';
import { requireRoles } from '../middlewares/rbac';

const router = Router();

// Only ADMIN can manage users
router.use(authenticate, requireRoles(['ADMIN']));

router.get('/', getUsers);
router.patch('/:id', updateUser);

export default router;
