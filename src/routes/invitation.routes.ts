import { Router } from "express";
import { acceptInvitationController, inviteUser, resendInvitationController } from "../controllers/invitation.controller.js";
import { authorizeSystem } from "../middleware/authorization.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { acceptInvitationSchema, createInvitationSchema } from "../validators/invitation.schema.js";

const router = Router();

router.post(
  "/organizations/:organizationId/invitations",
  authenticate,
  authorizeSystem("MEMBER_INVITE"),
  validate(createInvitationSchema),
  inviteUser
);

router.post(
  "/auth/invitations/accept",
  validate(acceptInvitationSchema),
  acceptInvitationController
);

router.post(
  "/organizations/:organizationId/invitations/:invitationId/resend",
  authenticate,
  authorizeSystem("MEMBER_INVITE"),
  resendInvitationController
);

export default router;