import { Router } from "express";
import { register, login, refresh, logout } from "../controllers/auth.controller.js";
import { loginSchema, registerSchema, refreshTokenSchema, logoutSchema } from "../validators/auth.validator.js";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  register
);

router.post(
  "/login",
  validate(loginSchema),
  login
);

router.post(
  "/refresh",
  validate(refreshTokenSchema),
  refresh
);

router.post(
  "/logout",
  authenticate,
  validate(logoutSchema),
  logout
);

export default router;