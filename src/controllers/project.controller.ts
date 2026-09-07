import type { Request, Response } from "express";
import { getProjectAccess, getProjects } from "../services/project.service.js";

export const getProjectsController = async (
    req: Request,
    res: Response
) => {
    const userId = req.userId;
    const organizationId = req.organizationId;

    const projects = await getProjects(userId, organizationId);

    res.status(200).json({
        message: "Projects fetched successfully",
        data: projects,
    });
};

export const getProjectAccessController = async (
    req: Request,
    res: Response
) => {
    const userId = req.userId;
    const organizationId = req.organizationId;
    const projectId = Number(req.params.projectId);

    const access = await getProjectAccess(
        userId,
        organizationId,
        projectId
    );

    res.status(200).json({
        message: "Project access fetched successfully",
        data: access,
    });
};