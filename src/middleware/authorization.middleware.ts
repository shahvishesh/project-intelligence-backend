import type{ Request, Response, NextFunction } from "express";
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
    res: Response,
    next: NextFunction
  ) => {
    const userId = req.userId;

    if (!userId) {
      throw new AppError("Unauthorized", 401);
    }

    const projectId = Number(req.params.projectId);

    if (!projectId) {
      throw new AppError("Project ID is required", 400);
    }

    const hasPermission = await prisma.projectMember.findFirst({
      where: {
        userId,
        projectId,
        status: "ACTIVE",
        project: {
          deletedAt: null,
        },
        roles: {
          some: {
            projectRole: {
              projectRolePermissions: {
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