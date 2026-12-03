
import { Request, Response } from "express";
import pool from "../config/database";

const estados = ["operativo", "mantenimiento", "inactivo"];

export async function obtenerAmbientes(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const result = await pool.query(
      "SELECT * FROM environments ORDER BY id"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al consultar ambientes" });
  }
}

export async function crearAmbiente(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { nombre, capacidad, ubicacion } = req.body;
    const capacidadNumero = Number(capacidad);

    if (
      typeof nombre !== "string" ||
      !nombre.trim() ||
      !Number.isInteger(capacidadNumero) ||
      capacidadNumero < 1 ||
      typeof ubicacion !== "string" ||
      !ubicacion.trim()
    ) {
      res.status(400).json({
        message: "Nombre, capacidad positiva y ubicación son obligatorios"
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO environments (nombre, capacidad, ubicacion)
       VALUES ($1, $2, $3) RETURNING *`,
      [nombre.trim(), capacidadNumero, ubicacion.trim()]
    );

    res.status(201).json({
      message: "Ambiente creado correctamente",
      ambiente: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear ambiente" });
  }
}

export async function actualizarAmbiente(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ message: "ID inválido" });
      return;
    }

    const { capacidad, estado } = req.body;
    const campos: string[] = [];
    const valores: unknown[] = [];

    if (capacidad !== undefined) {
      const numero = Number(capacidad);

      if (!Number.isInteger(numero) || numero < 1) {
        res.status(400).json({
          message: "La capacidad debe ser positiva"
        });
        return;
      }

      valores.push(numero);
      campos.push(`capacidad = $${valores.length}`);
    }

    if (estado !== undefined) {
      if (!estados.includes(estado)) {
        res.status(400).json({ message: "Estado inválido" });
        return;
      }

      valores.push(estado);
      campos.push(`estado = $${valores.length}`);
    }

    if (campos.length === 0) {
      res.status(400).json({
        message: "Envíe capacidad o estado para actualizar"
      });
      return;
    }

    valores.push(id);

    const result = await pool.query(
      `UPDATE environments
       SET ${campos.join(", ")}
       WHERE id = $${valores.length}
       RETURNING *`,
      valores
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Ambiente no encontrado" });
      return;
    }

    res.json({
      message: "Ambiente actualizado correctamente",
      ambiente: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar ambiente" });
  }
}

export async function eliminarAmbiente(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ message: "ID inválido" });
      return;
    }

    const result = await pool.query(
      `DELETE FROM environments
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Ambiente no encontrado" });
      return;
    }

    res.json({ message: "Ambiente eliminado correctamente" });
  } catch (error) {
    if ((error as { code?: string }).code === "23503") {
      res.status(409).json({
        message: "No se puede eliminar el ambiente porque tiene equipos asociados"
      });
      return;
    }

    console.error(error);
    res.status(500).json({ message: "Error al eliminar ambiente" });
  }
}
