import { Router } from 'express';
import { iniciarSesion, obtenerPerfil } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateLogin } from '../middlewares/validateAuth.middleware';

const router = Router();

router.post('/login', validateLogin, iniciarSesion);
router.get('/me', authenticate, obtenerPerfil);

export default router;
