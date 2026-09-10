import { Router } from 'express';
import {
  acceptInvitationController,
  getAssignableSystemRoles,
  getOrganizationInvitations,
  inviteUser,
  resendInvitationController,
  validateInvitationController,
} from '../controllers/invitation.controller.js';
import { authorizeSystem } from '../middleware/authorization.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import {
  acceptInvitationSchema,
  createInvitationSchema,
} from '../validators/invitation.schema.js';

const router = Router();

router.post(
  '/invite',
  authenticate,
  authorizeSystem('MEMBER_INVITE'),
  validate(createInvitationSchema),
  inviteUser,
);

router.post(
  '/auth/invitations/accept',
  validate(acceptInvitationSchema),
  acceptInvitationController,
);

router.post(
  '/invitations/:invitationId/resend',
  authenticate,
  authorizeSystem('MEMBER_INVITE'),
  resendInvitationController,
);

router.get('/system-roles', authenticate, getAssignableSystemRoles);

router.get(
  '/invitations',
  authenticate,
  authorizeSystem('MEMBER_VIEW'),
  getOrganizationInvitations,
);

router.get('/invitations/validate', validateInvitationController);

export default router;
