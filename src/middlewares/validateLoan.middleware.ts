import type { Request, Response, NextFunction } from 'express';

const allowedFields = new Set([
  'roomId',
  'instructorId',
  'aula',
  'numeroPC',
  'mouse',
  'teclados',
  'cargador',
  'numeroTVs',
  'controlTV',
  'instructorRecibe',
  'telefono',
  'nombreGuardaEntrega'
]);

const countFields = ['numeroPC', 'mouse', 'teclados', 'cargador', 'numeroTVs'] as const;
const textLimits: Record<string, number> = {
  aula: 120,
  instructorRecibe: 160,
  telefono: 40,
  nombreGuardaEntrega: 160
};

export function validateCreateLoan(req: Request, res: Response, next: NextFunction): void {
  const body = req.body as Record<string, unknown> | null;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ status: 'error', message: 'El cuerpo debe ser un objeto JSON.' });
    return;
  }

  if (Object.keys(body).some((key) => !allowedFields.has(key))) {
    res.status(400).json({ status: 'error', message: 'El cuerpo contiene campos no permitidos.' });
    return;
  }

  for (const field of ['roomId', 'instructorId']) {
    const value = Number(body[field]);
    if (!Number.isSafeInteger(value) || value < 1) {
      res.status(400).json({ status: 'error', message: `${field} debe ser un entero positivo.` });
      return;
    }
    body[field] = value;
  }

  for (const field of countFields) {
    const value = body[field];
    if (value !== undefined && (!Number.isSafeInteger(value) || (value as number) < 0)) {
      res.status(400).json({ status: 'error', message: `${field} debe ser un entero igual o mayor que cero.` });
      return;
    }
  }

  if (body.controlTV !== undefined && typeof body.controlTV !== 'boolean') {
    res.status(400).json({ status: 'error', message: 'controlTV debe ser verdadero o falso.' });
    return;
  }

  for (const [field, maxLength] of Object.entries(textLimits)) {
    const value = body[field];
    if (value !== undefined && (typeof value !== 'string' || value.length > maxLength)) {
      res.status(400).json({ status: 'error', message: `${field} debe ser texto de máximo ${maxLength} caracteres.` });
      return;
    }
  }

  next();
}
