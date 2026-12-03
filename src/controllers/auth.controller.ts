import type { Request, Response } from 'express';
import { ACCESS_TOKEN_TTL_SECONDS } from '../auth/jwt';
import { login } from '../services/auth.service';

export async function iniciarSesion(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await login(email, password);

    if (!result) {
      res.status(401).json({
        status: 'error',
        message: 'Correo o contraseña incorrectos.'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: {
        ...result,
        expiresIn: ACCESS_TOKEN_TTL_SECONDS
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: 'error',
      message: 'No fue posible iniciar sesión. Revisa la configuración del servidor.'
    });
  }
}

export function obtenerPerfil(req: Request, res: Response): void {
  res.status(200).json({ status: 'success', data: req.user });
}
