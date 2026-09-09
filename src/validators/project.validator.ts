import { z } from "zod";

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1, "Project name is required"),

    description: z.string().trim().optional(),

    startDate: z.coerce.date(),

    endDate: z.coerce.date().optional(),

    projectManagers: z
      .array(z.number().int().positive())
      .optional(),

    projectMembers: z
      .array(z.number().int().positive())
      .optional(),
  })
  .superRefine((data, ctx) => {
    // endDate cannot be before startDate
    if (data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        message: "End date cannot be before start date",
        path: ["endDate"],
      });
    }

    // A user cannot be both manager and member
    const managers = new Set(data.projectManagers ?? []);

    const overlappingUsers = (data.projectMembers ?? []).filter(
      (userId) => managers.has(userId)
    );

    if (overlappingUsers.length > 0) {
      ctx.addIssue({
        code: "custom",
        message:
          "A user cannot be assigned as both a project manager and project member",
        path: ["projectMembers"],
      });
    }
  });

export const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Project name is required")
      .optional(),

    description: z
      .string()
      .trim()
      .nullable()
      .optional(),

    status: z
      .enum([
        "PLANNED",
        "ACTIVE",
        "COMPLETED",
        "CANCELLED",
      ])
      .optional(),

    startDate: z.coerce.date().optional(),

    endDate: z
      .union([z.coerce.date(), z.null()])
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.startDate &&
      data.endDate instanceof Date &&
      data.endDate < data.startDate
    ) {
      ctx.addIssue({
        code: "custom",
        message: "End date cannot be before start date",
        path: ["endDate"],
      });
    }
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export type UpdateProjectInput = z.infer<
  typeof updateProjectSchema
>;

export const updateProjectMembersSchema = z
  .object({
    projectManagers: z.array(
      z.number().int().positive()
    ),

    projectMembers: z.array(
      z.number().int().positive()
    ),
  })
  .superRefine((data, ctx) => {
    const managers = new Set(data.projectManagers);

    const overlappingUsers = data.projectMembers.filter(
      (userId) => managers.has(userId)
    );

    if (overlappingUsers.length > 0) {
      ctx.addIssue({
        code: "custom",
        message:
          "A user cannot be assigned as both a project manager and project member",
        path: ["projectMembers"],
      });
    }
  });

export type UpdateProjectMembersInput = z.infer<
  typeof updateProjectMembersSchema
>;