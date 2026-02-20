// Project Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Task Types
export const TaskStatus = {
  Todo: 'Todo',
  InProgress: 'InProgress',
  Done: 'Done',
} as const;
export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

export const TaskPriority = {
  Low: 'Low',
  Medium: 'Medium',
  High: 'High',
} as const;
export type TaskPriority = typeof TaskPriority[keyof typeof TaskPriority];

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours?: number;
  actualHours?: number;
  parentTaskId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: string;
  parentTaskId: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

// Dashboard Types
export interface ProjectStats {
  projectId: string;
  totalTasks: number;
  completedTasks: number;
  tasksByStatus: Record<TaskStatus, number>;
  totalEstimatedHours: number;
  totalActualHours: number;
  completionPercentage: number;
}

export interface TasksResponse {
  data: Task[];
  total: number;
}

export interface ProjectsResponse {
  data: Project[];
  total: number;
}

