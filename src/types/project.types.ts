import type { ProjectStatus } from "../generated/prisma/browser.js";

export interface CreateProjectInput {
  name: string;
  description?: string;
  startDate: Date;
  endDate?: Date;
  projectManagers?: number[];
  projectMembers?: number[];
};