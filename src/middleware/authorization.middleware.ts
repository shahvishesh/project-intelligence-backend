import type { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export const authorizeSystem = (permissionName: string) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const userId = req.userId;

    if (!userId) {
      throw new AppError("Unauthorized", 401);
    }

    const hasPermission = await prisma.userSystemRole.findFirst({
      where: {
        userId,
        systemRole: {
          systemRolePermissions: {
            some: {
              permission: {
                name: permissionName,
                scope: "SYSTEM",
              },
            },
          },
        },
      },
    });

    if (!hasPermission) {
      throw new AppError("Forbidden", 403);
    }

    next();
  };
};

export const authorizeProject = (permissionName: string) => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ) => {
    const userId = req.userId;
    const organizationId = req.organizationId;

    if (!userId || !organizationId) {
      throw new AppError("Unauthorized", 401);
    }

    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      throw new AppError("Invalid project ID", 400);
    }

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

    /*
     * Admins have the effective permissions of PROJECT_MANAGER.
     *
     * They don't need to be ProjectMembers.
     */
    if (isAdmin) {
      const hasPermission = await prisma.projectRole.findFirst({
        where: {
          name: "PROJECT_MANAGER",
          permissions: {
            some: {
              permission: {
                name: permissionName,
                scope: "PROJECT",
              },
            },
          },
        },
      });

      if (!hasPermission) {
        throw new AppError("Forbidden", 403);
      }

      next();
      return;
    }

    /*
     * Regular users must have an active membership
     * and a project role granting the requested permission.
     */
    const hasPermission = await prisma.projectMember.findFirst({
      where: {
        userId,
        projectId,
        status: "ACTIVE",
        roles: {
          some: {
            projectRole: {
              permissions: {
                some: {
                  permission: {
                    name: permissionName,
                    scope: "PROJECT",
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!hasPermission) {
      throw new AppError("Forbidden", 403);
    }

    next();
  };
};