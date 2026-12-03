import { Router } from 'express';
import {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} from '../controllers/user.controller';
import { authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authorize('ADMIN'));
router.get('/', obtenerUsuarios);
router.post('/', crearUsuario);
router.get('/:id', obtenerUsuario);
router.patch('/:id', actualizarUsuario);
router.delete('/:id', eliminarUsuario);

export default router;
