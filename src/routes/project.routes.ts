import { Router } from "express";
import { createProjectController, deleteProjectController, getCreateProjectAvailableMembersController, getProjectAccessController, getProjectAvailableMembersController, getProjectByIdController, getProjectsController, updateProjectController, updateProjectMembersController } from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { createProjectSchema, updateProjectMembersSchema, updateProjectSchema } from "../validators/project.validator.js";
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
  "/available-members",
  authenticate,
  authorizeSystem("PROJECT_CREATE"),
  getCreateProjectAvailableMembersController
);

router.get(
  "/:projectId",
  authenticate,
  authorizeProject("PROJECT_VIEW"),
  getProjectByIdController
);

router.patch(
  "/:projectId",
  authenticate,
  authorizeProject("PROJECT_UPDATE"),
  validate(updateProjectSchema),
  updateProjectController
);

router.patch(
  "/:projectId/members",
  authenticate,
  authorizeProject("PROJECT_MANAGE_MEMBERS"),
  validate(updateProjectMembersSchema),
  updateProjectMembersController
);

router.delete(
  "/:projectId",
  authenticate,
  authorizeProject("PROJECT_DELETE"),
  deleteProjectController
);

router.get(
  "/:projectId/available-members",
  authenticate,
  authorizeProject("PROJECT_MANAGE_MEMBERS"),
  getProjectAvailableMembersController
);
export default router;