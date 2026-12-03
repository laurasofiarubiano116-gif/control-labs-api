import { Router } from 'express';
import authRoutes from './auth.routes';
import loanRoutes from './loan.routes';
import userRoutes from './user.routes';
import environmentRoutes from './environment.routes';
import equipmentRoutes from './equipment.routes';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use('/auth', authRoutes);
router.use(authenticate);
router.use('/loans', loanRoutes);
router.use('/users', userRoutes);
router.use('/environments', environmentRoutes);
router.use('/equipment', equipmentRoutes);

export default router;
