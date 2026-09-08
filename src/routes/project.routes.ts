import { Router } from "express";
import { createProjectController, getProjectAccessController, getProjectByIdController, getProjectsController } from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { createProjectSchema } from "../validators/project.validator.js";
import { validate } from "../middleware/validate.js";
import { authorizeProject, authorizeSystem } from "../middleware/authorization.middleware.js";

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

router.get(
  "/:projectId",
  authenticate,
  authorizeProject("PROJECT_VIEW"),
  getProjectByIdController
);

export default router;