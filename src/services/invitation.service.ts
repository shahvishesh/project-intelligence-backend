import prisma from "../config/prisma.js";
import type { AcceptInvitationInput, CreateInvitationRequest } from "../types/invitation.types.js";
import { AppError } from "../utils/AppError.js";
import { generateInvitationToken, hashInvitationToken } from "../utils/invitationToken.js";
import argon2 from "argon2";
import { sendInvitationEmail } from "./email.service.js";

export const createInvitation = async (
    inviterId: number,
    organizationId: number,
    { email, roles }: CreateInvitationRequest
) => {
    const inviter = await prisma.user.findFirst({
        where: {
            id: inviterId,
            organizationId,
        },
    });

    if (!inviter) {
        throw new AppError(
            "You are not a member of this organization",
            403
        );
    }

    if (roles.length === 0) {
        throw new AppError("At least one role is required", 400);
    }

    const uniqueRoles = [...new Set(roles)];

    const inviterRoles = await prisma.userSystemRole.findMany({
        where: {
            userId: inviterId,
        },
        include: {
            systemRole: true,
        },
    });

    const inviterRoleNames = inviterRoles.map(
        ({ systemRole }) => systemRole.name
    );

    const isSystemAdmin = inviterRoleNames.includes("SYSTEM_ADMIN");
    const isOrgAdmin = inviterRoleNames.includes("ORG_ADMIN");

    if (!isSystemAdmin && !isOrgAdmin) {
        throw new AppError(
            "You are not allowed to invite users",
            403
        );
    }

    const assignableRoles = isSystemAdmin
        ? ["SYSTEM_ADMIN", "ORG_ADMIN", "ORG_MEMBER"]
        : ["ORG_ADMIN", "ORG_MEMBER"];

    const invalidRoles = uniqueRoles.filter(
        (role) => !assignableRoles.includes(role)
    );

    if (invalidRoles.length > 0) {
        throw new AppError(
            `You are not allowed to assign: ${invalidRoles.join(", ")}`,
            403
        );
    }

    const existingUser = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (existingUser) {
        throw new AppError(
            "A user with this email already exists",
            409
        );
    }

    const existingInvitation =
        await prisma.organizationInvitation.findFirst({
            where: {
                email,
                organizationId,
                status: "PENDING",
                expiresAt: {
                    gt: new Date(),
                },
            },
        });

    if (existingInvitation) {
        throw new AppError(
            "A pending invitation already exists for this email",
            409
        );
    }

    const { token, tokenHash } = generateInvitationToken();

    const systemRoles = await prisma.systemRole.findMany({
        where: {
            name: {
                in: uniqueRoles,
            },
        },
    });

    if (systemRoles.length !== uniqueRoles.length) {
        throw new AppError("One or more roles do not exist", 400);
    }

    const invitation = await prisma.organizationInvitation.create({
        data: {
            email,
            organizationId,
            invitedById: inviterId,
            tokenHash,
            expiresAt: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
            ),
            roles: {
                create: systemRoles.map((role) => ({
                    systemRoleId: role.id,
                })),
            },
        },
        include: {
            organization: true,
            roles: {
                include: {
                    systemRole: true,
                },
            },
        },
    });

    await sendInvitationEmail({
        to: invitation.email,
        organizationName: invitation.organization.name,
        token,
    });

    return invitation;
};

export const acceptInvitation = async (
    { token, name, password }: AcceptInvitationInput
) => {
    const tokenHash = hashInvitationToken(token);

    const invitation = await prisma.organizationInvitation.findUnique({
        where: {
            tokenHash,
        },
        include: {
            roles: {
                include: {
                    systemRole: true,
                },
            },
        },
    });

    if (!invitation) {
        throw new AppError("Invalid invitation", 400);
    }

    if (invitation.status !== "PENDING") {
        throw new AppError("Invitation is no longer valid", 400);
    }

    if (invitation.expiresAt <= new Date()) {
        throw new AppError("Invitation has expired", 400);
    }

    const existingUser = await prisma.user.findUnique({
        where: {
            email: invitation.email,
        },
    });

    if (existingUser) {
        throw new AppError(
            "A user with this email already exists",
            409
        );
    }

    const passwordHash = await argon2.hash(password);

    const user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
            data: {
                name,
                email: invitation.email,
                passwordHash,
                organizationId: invitation.organizationId,
            },
        });

        await tx.userSystemRole.createMany({
            data: invitation.roles.map(({ systemRole }) => ({
                userId: newUser.id,
                systemRoleId: systemRole.id,
            })),
        });

        await tx.organizationInvitation.update({
            where: {
                id: invitation.id,
            },
            data: {
                status: "ACCEPTED",
                acceptedAt: new Date(),
            },
        });

        return newUser;
    });

    return user;
};

export const resendInvitation = async (
    organizationId: number,
    invitationId: number
) => {
    const invitation =
        await prisma.organizationInvitation.findFirst({
            where: {
                id: invitationId,
                organizationId,
                status: "PENDING",
            },
            include: {
                organization: true,
            },
        });

    if (!invitation) {
        throw new AppError(
            "Invitation not found",
            404
        );
    }

    const { token, tokenHash } =
        generateInvitationToken();

    const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    const updatedInvitation =
        await prisma.organizationInvitation.update({
            where: {
                id: invitation.id,
            },
            data: {
                tokenHash,
                expiresAt,
            },
            include: {
                organization: true,
            },
        });

    await sendInvitationEmail({
        to: updatedInvitation.email,
        organizationName:
            updatedInvitation.organization.name,
        token,
    });
};

export const getAssignableSystemRolesService = async (
    userId: number
) => {
    const userRoles = await prisma.userSystemRole.findMany({
        where: {
            userId,
        },
        include: {
            systemRole: true,
        },
    });

    const roleNames = userRoles.map(
        (userRole) => userRole.systemRole.name
    );

    const isSystemAdmin = roleNames.includes("SYSTEM_ADMIN");

    if (isSystemAdmin) {
        return prisma.systemRole.findMany({
            orderBy: {
                id: "asc",
            },
            select: {
                id: true,
                name: true,
            },
        });
    }

    return prisma.systemRole.findMany({
        where: {
            name: {
                not: "SYSTEM_ADMIN",
            },
        },
        orderBy: {
            id: "asc",
        },
        select: {
            id: true,
            name: true,
        },
    });
};

export const getOrganizationInvitationsService = async (
    organizationId: number
) => {
    const invitations = await prisma.organizationInvitation.findMany({
        where: {
            organizationId,
        },
        select: {
            id: true,
            email: true,
            status: true,
            expiresAt: true,
            createdAt: true,

            roles: {
                select: {
                    systemRole: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },

            invitedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },

        orderBy: {
            createdAt: "desc",
        },
    });

    return invitations.map((invitation) => ({
        ...invitation,
        roles: invitation.roles.map((role) => role.systemRole),
    }));
};

export const validateInvitation = async (
    token: string
) => {
    const tokenHash = hashInvitationToken(token);

    const invitation =
        await prisma.organizationInvitation.findUnique({
            where: {
                tokenHash,
            },
            include: {
                organization: true,
            },
        });

    if (!invitation) {
        throw new AppError("Invalid invitation", 400);
    }

    if (invitation.status !== "PENDING") {
        throw new AppError(
            "Invitation is no longer valid",
            400
        );
    }

    if (invitation.expiresAt <= new Date()) {
        throw new AppError(
            "Invitation has expired",
            400
        );
    }

    return {
        email: invitation.email,
        organization: {
            id: invitation.organization.id,
            name: invitation.organization.name,
        },
    };
};