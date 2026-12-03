
import { Request, Response } from "express";
import { scrypt, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import pool from "../config/database";

function verificarPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  const [salt, hashGuardado] = passwordHash.split(":");

  if (!salt || !hashGuardado || !/^[0-9a-f]+$/i.test(hashGuardado)) {
    return Promise.resolve(false);
  }

  const hashBuffer = Buffer.from(hashGuardado, "hex");

  if (hashBuffer.length !== 64) {
    return Promise.resolve(false);
  }

  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(timingSafeEqual(key, hashBuffer));
    });
  });
}

export async function iniciarSesion(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { correo, password } = req.body;

    if (
      typeof correo !== "string" ||
      !correo.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      res.status(400).json({
        message: "Ingrese correo y contraseña"
      });
      return;
    }

    const resultado = await pool.query(
      `SELECT id, nombre, correo, password_hash, rol, estado
       FROM users
       WHERE correo = $1 AND eliminado = FALSE`,
      [correo.trim().toLowerCase()]
    );

    if (resultado.rows.length === 0) {
      res.status(401).json({
        message: "Correo o contraseña incorrectos"
      });
      return;
    }

    const usuario = resultado.rows[0];

    if (usuario.estado !== "activo") {
      res.status(403).json({
        message: "El usuario está inactivo"
      });
      return;
    }

    const passwordValida = await verificarPassword(
      password,
      usuario.password_hash
    );

    if (!passwordValida) {
      res.status(401).json({
        message: "Correo o contraseña incorrectos"
      });
      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      res.status(500).json({
        message: "La configuración de autenticación no es válida"
      });
      return;
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        correo: usuario.correo,
        rol: usuario.rol
      },
      secret,
      { expiresIn: "8h" }
    );

    res.status(200).json({
      status: "success",
      message: "Inicio de sesión exitoso",
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al iniciar sesión"
    });
  }
}
