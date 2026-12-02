import { NextFunction, Request, Response } from 'express';
import { DomainError } from '../errors/domain.error';

const statusByCode = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409
} as const;

export const globalErrorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof DomainError) {
    res.status(statusByCode[error.code]).json({
      success: false,
      code: error.code,
      error: error.message
    });
    return;
  }

  if (typeof error === 'object' && error !== null &&
      'type' in error && error.type === 'entity.parse.failed') {
    res.status(400).json({ success: false, error: 'El cuerpo JSON está malformado.' });
    return;
  }

  console.error(error);
  res.status(500).json({
    status: 'error',
    message: 'Error interno del servidor en ControlLabs',
    timestamp: new Date().toISOString()
  });
};
