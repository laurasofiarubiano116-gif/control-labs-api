import pool from '../config/database';
import type { AuthenticatedUser } from '../auth/authenticated-user';

export interface DatosPrestamo {
  aula?: string;
  roomId: number;
  instructorId: number;
  guardaId: number;
  numeroPC?: number;
  mouse?: number;
  teclados?: number;
  cargador?: number;
  numeroTVs?: number;
  controlTV?: boolean;
  instructorRecibe?: string;
  telefono?: string;
  nombreGuardaEntrega?: string;
}

export interface FiltrosHistorial {
  room?: string;
  roomId?: number;
  startDate?: string;
  endDate?: string;
}

function ownershipClause(user: AuthenticatedUser, values: unknown[]): string {
  if (user.rol === 'GUARDA') {
    values.push(user.id);
    return ` AND guarda_id = $${values.length}`;
  }
  if (user.rol === 'INSTRUCTOR') {
    values.push(user.id);
    return ` AND instructor_id = $${values.length}`;
  }
  return '';
}

export const obtenerPrestamos = async (user: AuthenticatedUser) => {
  const values: unknown[] = [];
  const scope = ownershipClause(user, values);
  const resultado = await pool.query(
    `SELECT * FROM loans WHERE TRUE${scope} ORDER BY id ASC`,
    values
  );
  return resultado.rows;
};

export const obtenerPrestamo = async (id: number, user: AuthenticatedUser) => {
  const values: unknown[] = [id];
  const scope = ownershipClause(user, values);
  const resultado = await pool.query(
    `SELECT * FROM loans WHERE id = $1${scope} LIMIT 1`,
    values
  );
  return resultado.rows[0];
};

export const buscarPrestamoPorId = async (id: number) => {
  const resultado = await pool.query(
    'SELECT * FROM loans WHERE id = $1 LIMIT 1',
    [id]
  );
  return resultado.rows[0];
};

export const crearPrestamo = async (datos: DatosPrestamo) => {
  const instructor = await pool.query(
    `SELECT id FROM users
     WHERE id = $1 AND rol = 'instructor' AND estado = 'activo'
       AND eliminado = FALSE
     LIMIT 1`,
    [datos.instructorId]
  );
  if (instructor.rows.length === 0) {
    const error = new Error('El instructor seleccionado no existe o no está activo.') as Error & { code: string };
    error.code = 'INSTRUCTOR_NOT_FOUND';
    throw error;
  }

  const ambiente = await pool.query(
    'SELECT nombre FROM environments WHERE id = $1 LIMIT 1',
    [datos.roomId]
  );
  if (ambiente.rows.length === 0) {
    const error = new Error('El ambiente indicado no existe.') as Error & { code: string };
    error.code = 'ROOM_NOT_FOUND';
    throw error;
  }

  const aula = datos.aula?.trim() || ambiente.rows[0].nombre;
  const resultado = await pool.query(
    `INSERT INTO loans (
      aula, numero_pc, mouse, teclados, cargador,
      numero_tvs, control_tv, instructor_recibe,
      telefono, nombre_guarda_entrega, guarda_id,
      instructor_id, room_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING *`,
    [
      aula,
      datos.numeroPC ?? 0,
      datos.mouse ?? 0,
      datos.teclados ?? 0,
      datos.cargador ?? 0,
      datos.numeroTVs ?? 0,
      datos.controlTV ?? false,
      datos.instructorRecibe ?? null,
      datos.telefono ?? null,
      datos.nombreGuardaEntrega ?? null,
      datos.guardaId,
      datos.instructorId,
      datos.roomId
    ]
  );

  return resultado.rows[0];
};

export const aceptarPrestamo = async (id: number, instructorId: number) => {
  const resultado = await pool.query(
    `UPDATE loans
     SET estado = 'APROBADO_Y_FIRMADO'
     WHERE id = $1
       AND instructor_id = $2
       AND estado = 'PENDIENTE_APROBACION'
     RETURNING *`,
    [id, instructorId]
  );
  return resultado.rows[0];
};

export const obtenerHistorial = async (
  filtros: FiltrosHistorial,
  user: AuthenticatedUser
) => {
  let consulta = 'SELECT * FROM loans WHERE TRUE';
  const valores: unknown[] = [];

  if (filtros.roomId !== undefined) {
    valores.push(filtros.roomId);
    consulta += ` AND room_id = $${valores.length}`;
  } else if (filtros.room) {
    valores.push(filtros.room);
    consulta += ` AND aula = $${valores.length}`;
  }

  if (filtros.startDate) {
    valores.push(filtros.startDate);
    consulta += ` AND fecha_hora_recibido >= $${valores.length}`;
  }

  if (filtros.endDate) {
    valores.push(`${filtros.endDate}T23:59:59.999`);
    consulta += ` AND fecha_hora_recibido <= $${valores.length}`;
  }

  consulta += ownershipClause(user, valores);
  consulta += ' ORDER BY fecha_hora_recibido DESC';

  const resultado = await pool.query(consulta, valores);
  return resultado.rows;
};
