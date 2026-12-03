import { Router } from 'express';

import {
  obtenerPrestamos,
  crearPrestamo,
  aceptarPrestamo,
  obtenerHistorial
} from '../controllers/loan.controller';

import {
  verificarToken,
  verificarAdmin
} from '../middlewares/auth.middleware';

const router = Router();

router.get('/history', verificarToken, verificarAdmin, obtenerHistorial);
router.get('/search', verificarToken, verificarAdmin, obtenerHistorial);
router.get('/', verificarToken, verificarAdmin, obtenerPrestamos);
router.post('/', verificarToken, verificarAdmin, crearPrestamo);
router.put('/:id/accept', verificarToken, verificarAdmin, aceptarPrestamo);

export default router;

