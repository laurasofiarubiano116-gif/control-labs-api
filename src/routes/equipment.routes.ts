import { Router } from "express";

import {
  obtenerEquipos,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo
} from "../controllers/equipment.controller";

import {
  verificarToken,
  verificarAdmin,
  verificarRoles
} from "../middlewares/auth.middleware";

const router = Router();

router.get(
  "/",
  verificarToken,
  verificarRoles("admin", "docente"),
  obtenerEquipos
);

router.post("/", verificarToken, verificarAdmin, crearEquipo);

router.patch("/:id", verificarToken, verificarAdmin, actualizarEquipo);

router.delete("/:id", verificarToken, verificarAdmin, eliminarEquipo);

export default router;
