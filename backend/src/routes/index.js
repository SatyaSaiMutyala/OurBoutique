import { Router } from 'express';
import healthRoutes from './health.routes.js';

const router = Router();

router.use('/health', healthRoutes);
// router.use('/auth', authRoutes);
// router.use('/users', userRoutes);
// router.use('/vendors', vendorRoutes);
// router.use('/products', productRoutes);
// router.use('/orders', orderRoutes);

export default router;
