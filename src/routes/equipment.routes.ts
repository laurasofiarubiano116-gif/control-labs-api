import { Router } from 'express';
import {
  obtenerEquipos,
  crearEquipo,
  actualizarEquipo
} from '../controllers/equipment.controller';
import { authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', obtenerEquipos);
router.post('/', authorize('ADMIN'), crearEquipo);
router.patch('/:id', authorize('ADMIN'), actualizarEquipo);

export default router;
