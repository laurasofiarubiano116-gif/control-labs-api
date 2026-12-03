
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface DatosToken {
  id: number;
  correo: string;
  rol: string;
}

declare global {
  namespace Express {
    interface Request {
      usuario?: DatosToken;
    }
  }
}

export function verificarToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith("Bearer ")) {
      res.status(401).json({
        message: "Debe iniciar sesión para acceder"
      });
      return;
    }

    const token = autorizacion.split(" ")[1];
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
      res.status(401).json({
        message: "Token no válido"
      });
      return;
    }

    const datos = jwt.verify(token, secret) as DatosToken;

    req.usuario = datos;

    next();
  } catch {
    res.status(401).json({
      message: "Token inválido o expirado"
    });
  }
}

export function verificarAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.usuario?.rol !== "admin") {
    res.status(403).json({
      message: "No tiene permisos de administrador"
    });
    return;
  }

  next();
}


export function verificarRoles(...rolesPermitidos: string[]) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      res.status(403).json({
        message: "No tiene permisos para realizar esta operación"
      });
      return;
    }

    next();
  };
}

