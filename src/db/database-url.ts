import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Falta configurar ${name} en el archivo .env.`);
  return value;
}

export function createDatabaseUrl(): string {
  const host = required('PGHOST');
  const port = process.env.PGPORT?.trim() || '5432';
  const database = required('PGDATABASE');
  const user = required('PGUSER');
  const password = required('PGPASSWORD');
  const schema = process.env.PGSCHEMA?.trim() || 'public';

  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error('PGPORT debe ser un puerto válido entre 1 y 65535.');
  }

  const url = new URL(
    `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`
  );
  url.searchParams.set('schema', schema);
  const sslMode = process.env.PGSSLMODE?.trim();
  if (sslMode) url.searchParams.set('sslmode', sslMode);
  return url.toString();
}
