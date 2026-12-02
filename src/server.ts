import 'dotenv/config';
import app from './app';
import prisma from './db/prisma';

const PORT = Number(process.env.PORT || 5000);

async function startServer(): Promise<void> {
  await prisma.$connect();
  const server = app.listen(PORT, () => {
    console.log(`Servidor ControlLabs corriendo en http://localhost:${PORT}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`${signal}: cerrando el servidor...`);
    server.close(() => {
      void prisma.$disconnect().finally(() => process.exit(0));
    });
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch(async (error: unknown) => {
  console.error('No se pudo conectar a PostgreSQL:', error);
  await prisma.$disconnect();
  process.exitCode = 1;
});
