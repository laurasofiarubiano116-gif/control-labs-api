import { Router } from "express";

import {
  obtenerAmbientes,
  crearAmbiente,
  actualizarAmbiente,
  eliminarAmbiente
} from "../controllers/environment.controller";

import {
  verificarToken,
  verificarAdmin,
  verificarRoles
} from "../middlewares/auth.middleware";

const router = Router();

router.get("/", verificarToken, verificarRoles("admin", "docente"), obtenerAmbientes);
router.post("/", verificarToken, verificarAdmin, crearAmbiente);
router.patch("/:id", verificarToken, verificarAdmin, actualizarAmbiente);
router.delete("/:id", verificarToken, verificarAdmin, eliminarAmbiente);

export default router;
