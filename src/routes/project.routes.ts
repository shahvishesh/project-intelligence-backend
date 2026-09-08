import { Router } from "express";
import { createProjectController, getProjectAccessController, getProjectsController } from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { createProjectSchema } from "../validators/project.validator.js";
import { validate } from "../middleware/validate.js";
import { authorizeSystem } from "../middleware/authorization.middleware.js";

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

router.post(
  "/create",
  authenticate,
  authorizeSystem("PROJECT_CREATE"),
  validate(createProjectSchema),
  createProjectController
);

export default router;