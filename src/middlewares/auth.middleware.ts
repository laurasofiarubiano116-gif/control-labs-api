import type { Request, Response, NextFunction } from 'express';
import type { UserRole } from '../auth/roles';
import { isUserRole } from '../auth/roles';
import { verifyAccessToken } from '../auth/jwt';

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authorization = req.header('authorization');
  const match = authorization?.match(/^Bearer ([^\s]+)$/i);

  if (!match) {
    res.status(401).json({
      status: 'error',
      message: 'Debes iniciar sesión para continuar.'
    });
    return;
  }

  try {
    req.user = verifyAccessToken(match[1]);
    next();
  } catch {
    res.status(401).json({
      status: 'error',
      message: 'El token no es válido o ya venció.'
    });
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        status: 'error',
        message: 'Debes iniciar sesión para continuar.'
      });
      return;
    }

    if (!isUserRole(req.user.rol) || !allowedRoles.includes(req.user.rol)) {
      res.status(403).json({
        status: 'error',
        message: 'No tienes permiso para realizar esta acción.'
      });
      return;
    }

    next();
  };
}
