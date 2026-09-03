import type { Request, Response, NextFunction } from "express";
import { acceptInvitation, createInvitation, getAssignableSystemRolesService, getOrganizationInvitationsService, resendInvitation } from "../services/invitation.service.js";

export const inviteUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const inviterId = req.userId!;

        const organizationId = Number(req.organizationId);

        const { email, roles } = req.body;

        const result = await createInvitation(
            inviterId,
            organizationId,
            {
                email,
                roles,
            }
        );

        res.status(201).json({
            message: "Invitation created successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const acceptInvitationController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { token, name, password } = req.body;

        const user = await acceptInvitation({ token, name, password });

        res.status(201).json({
            message: "Invitation accepted successfully",
            user,
        });
    } catch (error) {
        next(error);
    }
};

export const resendInvitationController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const organizationId = Number(req.organizationId);
        const invitationId = Number(req.params.invitationId);

        await resendInvitation(
            organizationId,
            invitationId
        );

        res.status(200).json({
            message: "Invitation resent successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const getAssignableSystemRoles = async (
    req: Request,
    res: Response
) => {
    const roles = await getAssignableSystemRolesService(req.userId);

    return res.status(200).json({
        message: "Assignable system roles fetched successfully",
        data: roles,
    });
};

export const getOrganizationInvitations = async (
    req: Request,
    res: Response
) => {
    const invitations = await getOrganizationInvitationsService(
        req.organizationId
    );

    return res.status(200).json({
        message: "Organization invitations fetched successfully",
        data: invitations,
    });
};