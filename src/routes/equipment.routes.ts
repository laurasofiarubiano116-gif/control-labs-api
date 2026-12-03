import { Router } from "express";

import {
  obtenerEquipos,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo
} from "../controllers/equipment.controller";

import {
  verificarToken,
  verificarAdmin
} from "../middlewares/auth.middleware";

const router = Router();

router.get("/", verificarToken, verificarAdmin, obtenerEquipos);
router.post("/", verificarToken, verificarAdmin, crearEquipo);
router.patch("/:id", verificarToken, verificarAdmin, actualizarEquipo);
router.delete("/:id", verificarToken, verificarAdmin, eliminarEquipo);

export default router;
