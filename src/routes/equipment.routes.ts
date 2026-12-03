
import { Router } from "express";

import {
  obtenerEquipos,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo
} from "../controllers/equipment.controller";

const router = Router();

router.get("/", obtenerEquipos);
router.post("/", crearEquipo);
router.patch("/:id", actualizarEquipo);
router.delete("/:id", eliminarEquipo);

export default router;
