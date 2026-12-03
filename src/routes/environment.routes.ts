import { Router } from 'express';
import {
  obtenerAmbientes,
  crearAmbiente,
  actualizarAmbiente
} from '../controllers/environment.controller';
import { authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', obtenerAmbientes);
router.post('/', authorize('ADMIN'), crearAmbiente);
router.patch('/:id', authorize('ADMIN'), actualizarAmbiente);

export default router;
