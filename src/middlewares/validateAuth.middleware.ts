import type { Request, Response, NextFunction } from 'express';

export function validateLogin(req: Request, res: Response, next: NextFunction): void {
  const body = req.body as Record<string, unknown> | null;
  const email = body?.email;
  const password = body?.password;

  if (
    !body || typeof email !== 'string' ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    password.length === 0 ||
    Buffer.byteLength(password, 'utf8') > 1024 ||
    Object.keys(body).some((key) => key !== 'email' && key !== 'password')
  ) {
    res.status(400).json({
      status: 'error',
      message: 'Envíe únicamente un correo válido y una contraseña.'
    });
    return;
  }

  next();
}
