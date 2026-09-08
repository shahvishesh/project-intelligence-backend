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