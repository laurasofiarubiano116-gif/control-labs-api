import { Router } from 'express';
import {
  obtenerPrestamos,
  obtenerPrestamo,
  crearPrestamo,
  aceptarPrestamo,
  obtenerHistorial
} from '../controllers/loan.controller';
import { authorize } from '../middlewares/auth.middleware';
import { validateCreateLoan } from '../middlewares/validateLoan.middleware';

const router = Router();

router.get('/history', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), obtenerHistorial);
router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), obtenerHistorial);
router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), obtenerPrestamos);
router.post('/', authorize('GUARDA'), validateCreateLoan, crearPrestamo);
router.put('/:id/accept', authorize('INSTRUCTOR'), aceptarPrestamo);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), obtenerPrestamo);

export default router;
