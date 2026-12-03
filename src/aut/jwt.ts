import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AuthenticatedUser } from './authenticated-user';
import { normalizeRole } from './roles';

const ISSUER = 'controllabs-api';
const AUDIENCE = 'controllabs-client';
export const ACCESS_TOKEN_TTL_SECONDS = 900;

interface JwtClaims {
  sub: string;
  nombre: string;
  correo: string;
  rol: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
}

export function assertJwtSecret(): void {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 bytes.');
  }
}

function getSecret(): string {
  assertJwtSecret();
  const secret = process.env.JWT_SECRET as string;
  return secret;
}

function encodeJson(value: object): string {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

function sign(input: string): Buffer {
  return createHmac('sha256', getSecret()).update(input).digest();
}

export function createAccessToken(user: AuthenticatedUser): string {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' });
  const payload: JwtClaims = {
    sub: String(user.id),
    nombre: user.nombre,
    correo: user.correo,
    rol: user.rol,
    iss: ISSUER,
    aud: AUDIENCE,
    iat: now,
    exp: now + ACCESS_TOKEN_TTL_SECONDS
  };
  const body = encodeJson(payload);
  const input = `${header}.${body}`;
  return `${input}.${sign(input).toString('base64url')}`;
}

export function verifyAccessToken(token: string): AuthenticatedUser {
  if (token.length > 8192) throw new Error('Token inválido.');

  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Token inválido.');

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8')) as {
    alg?: unknown;
    typ?: unknown;
  };
  if (header.alg !== 'HS256' || header.typ !== 'JWT') {
    throw new Error('Algoritmo JWT no permitido.');
  }

  const input = `${encodedHeader}.${encodedPayload}`;
  const supplied = Buffer.from(encodedSignature, 'base64url');
  const expected = sign(input);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    throw new Error('Firma JWT inválida.');
  }

  const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as Partial<JwtClaims>;
  const now = Math.floor(Date.now() / 1000);
  const id = Number(payload.sub);
  const rol = normalizeRole(payload.rol);

  if (
    !Number.isSafeInteger(id) || id < 1 ||
    typeof payload.nombre !== 'string' ||
    typeof payload.correo !== 'string' ||
    !rol ||
    payload.iss !== ISSUER ||
    payload.aud !== AUDIENCE ||
    !Number.isSafeInteger(payload.iat) ||
    !Number.isSafeInteger(payload.exp) ||
    (payload.exp as number) <= now ||
    (payload.iat as number) > now + 60
  ) {
    throw new Error('Claims JWT inválidos o vencidos.');
  }

  return { id, nombre: payload.nombre, correo: payload.correo, rol };
}
