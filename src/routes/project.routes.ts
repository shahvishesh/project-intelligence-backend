import { Router } from "express";
import { getProjectAccessController, getProjectsController } from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/",
  authenticate,
  getProjectsController
);

router.get(
  "/:projectId/access",
  authenticate,
  getProjectAccessController
);
export default router;