import { Router } from "express";

import {
  obtenerAmbientes,
  crearAmbiente,
  actualizarAmbiente,
  eliminarAmbiente
} from "../controllers/environment.controller";

const router = Router();

router.get("/", obtenerAmbientes);
router.post("/", crearAmbiente);
router.patch("/:id", actualizarAmbiente);
router.delete("/:id", eliminarAmbiente);

export default router;
