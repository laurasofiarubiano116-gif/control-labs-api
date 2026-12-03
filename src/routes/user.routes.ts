import { Router } from "express";
import {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} from "../controllers/user.controller";

import {
  verificarToken,
  verificarAdmin
} from "../middlewares/auth.middleware";

const router = Router();

router.get("/", verificarToken, verificarAdmin, obtenerUsuarios);
router.post("/", verificarToken, verificarAdmin, crearUsuario);
router.get("/:id", verificarToken, verificarAdmin, obtenerUsuario);
router.patch("/:id", verificarToken, verificarAdmin, actualizarUsuario);
router.delete("/:id", verificarToken, verificarAdmin, eliminarUsuario);

export default router;
