import type { TokenRole } from './roles';

export interface AuthenticatedUser {
  id: number;
  nombre: string;
  correo: string;
  rol: TokenRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
