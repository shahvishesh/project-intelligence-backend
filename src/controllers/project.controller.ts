import type { Request, Response } from "express";
import { createProject, deleteProject, getCreateProjectAvailableMembers, getProjectAccess, getProjectAvailableMembers, getProjectById, getProjects, updateProject, updateProjectMembers } from "../services/project.service.js";
import { AppError } from "../utils/AppError.js";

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

export const createProjectController = async (
    req: Request,
    res: Response
) => {
    const project = await createProject(
        req.organizationId,
        req.body
    );

    res.status(201).json({
        message: "Project created successfully",
        data: project,
    });
};

export const getProjectByIdController = async (
    req: Request,
    res: Response
) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        throw new AppError("Invalid project ID", 400);
    }

    const project = await getProjectById(
        req.organizationId,
        projectId
    );

    res.status(200).json({
        message: "Project fetched successfully",
        data: project,
    });
};

export const updateProjectController = async (
    req: Request,
    res: Response
) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        throw new AppError("Invalid project ID", 400);
    }

    const project = await updateProject(
        req.organizationId!,
        projectId,
        req.body
    );

    res.status(200).json({
        message: "Project updated successfully",
        data: project,
    });
};

export const updateProjectMembersController = async (
    req: Request,
    res: Response
) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        throw new AppError("Invalid project ID", 400);
    }

    const data = await updateProjectMembers(
        req.organizationId!,
        projectId,
        req.body
    );

    res.status(200).json({
        message: "Project members updated successfully",
        data,
    });
};

export const deleteProjectController = async (
    req: Request,
    res: Response
) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        throw new AppError("Invalid project ID", 400);
    }

    await deleteProject(
        req.organizationId!,
        projectId
    );

    res.status(200).json({
        message: "Project deleted successfully",
    });
};

export const getProjectAvailableMembersController = async (
  req: Request,
  res: Response
) => {
  const projectId = Number(req.params.projectId);

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }

  const members = await getProjectAvailableMembers(
    req.organizationId!,
    projectId
  );

  res.status(200).json({
    data: members,
  });
};

export const getCreateProjectAvailableMembersController = async (
  req: Request,
  res: Response
) => {
  const members = await getCreateProjectAvailableMembers(
    req.organizationId!
  );

  res.status(200).json({
    data: members,
  });
};