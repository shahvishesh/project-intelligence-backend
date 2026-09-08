export interface CreateProjectInput {
  name: string;
  description?: string;
  startDate: Date;
  endDate?: Date;
  projectManagers?: number[];
  projectMembers?: number[];
};