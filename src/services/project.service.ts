import prisma from "../config/prisma.js";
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