export const USER_ROLES = ['ADMIN', 'GUARDA', 'INSTRUCTOR'] as const;
export type UserRole = (typeof USER_ROLES)[number];
export type TokenRole = UserRole | 'LEGACY';

const ROLE_MAP: Record<string, TokenRole> = {
  admin: 'ADMIN',
  guarda: 'GUARDA',
  instructor: 'INSTRUCTOR',
  estudiante: 'LEGACY',
  docente: 'LEGACY'
};

export function normalizeRole(role: unknown): TokenRole | null {
  if (typeof role !== 'string') return null;
  return ROLE_MAP[role.trim().toLowerCase()] ?? null;
}

export function isUserRole(role: unknown): role is UserRole {
  return typeof role === 'string' &&
    (USER_ROLES as readonly string[]).includes(role);
}
