import prisma from "../config/prisma.js";
import type { CreateProjectInput } from "../types/project.types.js";
import { AppError } from "../utils/AppError.js";

export const getProjects = async (
    userId: number,
    organizationId: number
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            systemRoles: {
                select: {
                    systemRole: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const canViewAllProjects = user.systemRoles.some(
        ({ systemRole }) =>
            systemRole.name === "SYSTEM_ADMIN" ||
            systemRole.name === "ORG_ADMIN"
    );

    const projects = await prisma.project.findMany({
        where: {
            organizationId,
            deletedAt: null,

            // Regular members only see projects they belong to.
            // Admins see all projects in their organization.
            ...(canViewAllProjects
                ? {}
                : {
                    members: {
                        some: {
                            userId,
                            status: "ACTIVE",
                        },
                    },
                }),
        },

        select: {
            id: true,
            name: true,
            description: true,
            status: true,
            startDate: true,
            endDate: true,

            // Get this user's roles for each project.
            members: {
                where: {
                    userId,
                    status: "ACTIVE",
                },
                select: {
                    roles: {
                        select: {
                            projectRole: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            },
        },

        orderBy: {
            createdAt: "desc",
        },
    });

    return projects.map((project) => ({
        id: project.id,
        name: project.name,
        description: project.description,
        status: project.status,
        startDate: project.startDate,
        endDate: project.endDate,

        roles: project.members.flatMap((member) =>
            member.roles.map(({ projectRole }) => ({
                id: projectRole.id,
                name: projectRole.name,
            }))
        ),
    }));
};

export const getProjectAccess = async (
    userId: number,
    organizationId: number,
    projectId: number
) => {
    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            organizationId,
            deletedAt: null,
        },
        select: {
            id: true,
        },
    });

    if (!project) {
        throw new AppError("Project not found", 404);
    }

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            systemRoles: {
                select: {
                    systemRole: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const isAdmin = user.systemRoles.some(
        ({ systemRole }) =>
            systemRole.name === "SYSTEM_ADMIN" ||
            systemRole.name === "ORG_ADMIN"
    );

    if (isAdmin) {
        const projectManagerRole = await prisma.projectRole.findUnique({
            where: {
                name: "PROJECT_MANAGER",
            },
            select: {
                permissions: {
                    select: {
                        permission: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        if (!projectManagerRole) {
            throw new AppError("Project manager role not configured", 500);
        }

        return {
            projectId: project.id,
            roles: [],
            permissions: projectManagerRole.permissions.map(
                ({ permission }) => permission.name
            ),
        };
    }

    const projectMember = await prisma.projectMember.findFirst({
        where: {
            projectId: project.id,
            userId,
            status: "ACTIVE",
        },
        select: {
            roles: {
                select: {
                    projectRole: {
                        select: {
                            id: true,
                            name: true,
                            permissions: {
                                select: {
                                    permission: {
                                        select: {
                                            name: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!projectMember) {
        throw new AppError(
            "You do not have access to this project",
            403
        );
    }

    const roles = projectMember.roles.map(({ projectRole }) => ({
        id: projectRole.id,
        name: projectRole.name,
    }));

    const permissions = [
        ...new Set(
            projectMember.roles.flatMap(({ projectRole }) =>
                projectRole.permissions.map(
                    ({ permission }) => permission.name
                )
            )
        ),
    ];

    return {
        projectId: project.id,
        roles,
        permissions,
    };
};

export const createProject = async (
    organizationId: number,
    input: CreateProjectInput
) => {
    const projectManagers = input.projectManagers ?? [];
    const projectMembers = input.projectMembers ?? [];

    const userIds = [...new Set([...projectManagers, ...projectMembers])];

    const users = await prisma.user.findMany({
        where: {
            id: {
                in: userIds,
            },
            organizationId,
            deletedAt: null,
            isActive: true,
        },
        select: {
            id: true,
        },
    });

    if (users.length !== userIds.length) {
        throw new AppError(
            "One or more assigned users are invalid",
            400
        );
    }

    const projectRoles = await prisma.projectRole.findMany({
        where: {
            name: {
                in: ["PROJECT_MANAGER", "PROJECT_MEMBER"],
            },
        },
        select: {
            id: true,
            name: true,
        },
    });

    const projectManagerRole = projectRoles.find(
        (role) => role.name === "PROJECT_MANAGER"
    );

    const projectMemberRole = projectRoles.find(
        (role) => role.name === "PROJECT_MEMBER"
    );

    if (!projectManagerRole || !projectMemberRole) {
        throw new AppError("Project roles are not configured", 500);
    }

    const memberAssignments = [
        ...projectManagers.map((userId) => ({
            userId,
            projectRoleId: projectManagerRole.id,
        })),
        ...projectMembers.map((userId) => ({
            userId,
            projectRoleId: projectMemberRole.id,
        })),
    ];

    const project = await prisma.$transaction(async (tx) => {
        return tx.project.create({
            data: {
                name: input.name,
                startDate: input.startDate,
                organizationId,

                ...(input.description !== undefined && {
                    description: input.description,
                }),

                ...(input.endDate !== undefined && {
                    endDate: input.endDate,
                }),

                ...(memberAssignments.length > 0
                    ? {
                        members: {
                            create: memberAssignments.map(
                                ({ userId, projectRoleId }) => ({
                                    userId,
                                    roles: {
                                        create: {
                                            projectRoleId,
                                        },
                                    },
                                })
                            ),
                        },
                    }
                    : {}),
            },

            select: {
                id: true,
                name: true,
                description: true,
                status: true,
                startDate: true,
                endDate: true,
                organizationId: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    });

    return project;
};

export const getProjectById = async (
    organizationId: number,
    projectId: number
) => {
    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            organizationId,
            deletedAt: null,
        },
        select: {
            id: true,
            name: true,
            description: true,
            status: true,
            startDate: true,
            endDate: true,
            organizationId: true,
            createdAt: true,
            updatedAt: true,

            members: {
                where: {
                    status: "ACTIVE",
                },
                select: {
                    userId: true,
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                    roles: {
                        select: {
                            projectRole: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!project) {
        throw new AppError("Project not found", 404);
    }

    return {
        id: project.id,
        name: project.name,
        description: project.description,
        status: project.status,
        startDate: project.startDate,
        endDate: project.endDate,
        organizationId: project.organizationId,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,

        members: project.members.map((member) => ({
            userId: member.userId,
            name: member.user.name,
            email: member.user.email,
            roles: member.roles.map(({ projectRole }) => ({
                id: projectRole.id,
                name: projectRole.name,
            })),
        })),
    };
};