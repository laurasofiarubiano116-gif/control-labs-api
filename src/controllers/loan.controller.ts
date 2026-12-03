import type { Request, Response } from 'express';
import * as loanService from '../services/LoanService';

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function obtenerPrestamos(req: Request, res: Response): Promise<void> {
  try {
    const prestamos = await loanService.obtenerPrestamos(req.user!);
    res.status(200).json({ status: 'success', data: prestamos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Error al obtener los préstamos.' });
  }
}

export async function obtenerPrestamo(req: Request<{ id: string }>, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ status: 'error', message: 'ID de préstamo inválido.' });
    return;
  }

  try {
    const prestamo = await loanService.obtenerPrestamo(id, req.user!);
    if (prestamo) {
      res.status(200).json({ status: 'success', data: prestamo });
      return;
    }

    const existe = await loanService.buscarPrestamoPorId(id);
    if (!existe) {
      res.status(404).json({ status: 'error', message: 'Préstamo no encontrado.' });
      return;
    }

    res.status(403).json({ status: 'error', message: 'No tienes permiso para consultar este préstamo.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Error al consultar el préstamo.' });
  }
}

export async function crearPrestamo(req: Request, res: Response): Promise<void> {
  const roomId = Number(req.body?.roomId);
  const instructorId = Number(req.body?.instructorId);

  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    res.status(400).json({ status: 'error', message: 'roomId debe ser un identificador válido de ambiente.' });
    return;
  }
  if (!Number.isSafeInteger(instructorId) || instructorId < 1) {
    res.status(400).json({ status: 'error', message: 'instructorId debe ser un identificador válido.' });
    return;
  }

  try {
    const nuevoPrestamo = await loanService.crearPrestamo({
      ...req.body,
      roomId,
      instructorId,
      guardaId: req.user!.id
    });
    res.status(201).json({
      status: 'success',
      message: 'Préstamo registrado correctamente.',
      data: nuevoPrestamo
    });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'INSTRUCTOR_NOT_FOUND') {
      res.status(400).json({ status: 'error', message: 'El instructor seleccionado no existe o no está activo.' });
      return;
    }
    if (code === 'ROOM_NOT_FOUND') {
      res.status(400).json({ status: 'error', message: 'El ambiente indicado no existe.' });
      return;
    }

    console.error(error);
    res.status(500).json({ status: 'error', message: 'Error al registrar el préstamo.' });
  }
}

export async function aceptarPrestamo(req: Request<{ id: string }>, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ status: 'error', message: 'ID de préstamo inválido.' });
    return;
  }

  try {
    const prestamo = await loanService.aceptarPrestamo(id, req.user!.id);
    if (prestamo) {
      res.status(200).json({
        status: 'success',
        message: 'Préstamo aceptado correctamente.',
        data: prestamo
      });
      return;
    }

    const actual = await loanService.buscarPrestamoPorId(id);
    if (!actual) {
      res.status(404).json({ status: 'error', message: 'Préstamo no encontrado.' });
      return;
    }
    if (Number(actual.instructor_id) !== req.user!.id) {
      res.status(403).json({ status: 'error', message: 'No tienes permiso para aceptar este préstamo.' });
      return;
    }

    res.status(409).json({ status: 'error', message: 'El préstamo ya fue aceptado o no está pendiente.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Error al aceptar el préstamo.' });
  }
}

export async function obtenerHistorial(req: Request, res: Response): Promise<void> {
  const parseQueryText = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim() ? value.trim() : undefined;

  const roomIdText = parseQueryText(req.query.roomId);
  const roomId = roomIdText === undefined ? undefined : Number(roomIdText);
  if (roomId !== undefined && (!Number.isSafeInteger(roomId) || roomId < 1)) {
    res.status(400).json({ status: 'error', message: 'roomId inválido.' });
    return;
  }

  const startDate = parseQueryText(req.query.startDate);
  const endDate = parseQueryText(req.query.endDate);
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if ((startDate && !datePattern.test(startDate)) || (endDate && !datePattern.test(endDate))) {
    res.status(400).json({ status: 'error', message: 'Las fechas deben usar el formato AAAA-MM-DD.' });
    return;
  }

  try {
    const historial = await loanService.obtenerHistorial({
      room: roomId === undefined ? parseQueryText(req.query.room) : undefined,
      roomId,
      startDate,
      endDate
    }, req.user!);

    res.status(200).json({ status: 'success', data: historial });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Error al obtener el historial.' });
  }
}
