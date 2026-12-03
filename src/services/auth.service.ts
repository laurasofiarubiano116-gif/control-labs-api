import { scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import pool from '../config/database';
import type { AuthenticatedUser } from '../auth/authenticated-user';
import { normalizeRole } from '../auth/roles';
import { createAccessToken } from '../auth/jwt';

const scrypt = promisify(scryptCallback);

interface LoginUserRow {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: string;
  password_hash: string | null;
}

async function verifyPassword(password: string, storedHash: string | null): Promise<boolean> {
  if (!storedHash) return false;
  const [salt, hashHex, extra] = storedHash.split(':');
  if (!salt || !hashHex || extra !== undefined || !/^[a-f0-9]{128}$/i.test(hashHex)) {
    return false;
  }

  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, salt, expected.length) as Buffer;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export interface LoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthenticatedUser;
}

export async function login(email: string, password: string): Promise<LoginResult | null> {
  const result = await pool.query<LoginUserRow>(
    `SELECT id, nombre, correo, rol, estado, password_hash
     FROM users
     WHERE LOWER(correo) = $1 AND eliminado = FALSE
     LIMIT 1`,
    [email.trim().toLowerCase()]
  );

  const user = result.rows[0];
  if (!user || user.estado !== 'activo') return null;
  if (!(await verifyPassword(password, user.password_hash))) return null;

  const rol = normalizeRole(user.rol);
  if (!rol) return null;

  const profile: AuthenticatedUser = {
    id: Number(user.id),
    nombre: user.nombre,
    correo: user.correo,
    rol
  };

  return {
    accessToken: createAccessToken(profile),
    tokenType: 'Bearer',
    expiresIn: 900,
    user: profile
  };
}
