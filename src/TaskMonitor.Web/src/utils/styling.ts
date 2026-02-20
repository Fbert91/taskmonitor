import { TaskPriority, TaskStatus } from '@/types';

export const getPriorityColor = (priority: TaskPriority): string => {
  switch (priority) {
    case TaskPriority.Low:
      return 'bg-green-100 text-green-800 border-green-300';
    case TaskPriority.Medium:
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case TaskPriority.High:
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

export const getPriorityBgColor = (priority: TaskPriority): string => {
  switch (priority) {
    case TaskPriority.Low:
      return '#10b981';
    case TaskPriority.Medium:
      return '#f59e0b';
    case TaskPriority.High:
      return '#ef4444';
    default:
      return '#6b7280';
  }
};

export const getStatusColor = (status: TaskStatus): string => {
  switch (status) {
    case TaskStatus.Todo:
      return 'bg-gray-100 text-gray-800 border-gray-300';
    case TaskStatus.InProgress:
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case TaskStatus.Done:
      return 'bg-green-100 text-green-800 border-green-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

export const getStatusLabel = (status: TaskStatus): string => {
  switch (status) {
    case TaskStatus.Todo:
      return 'To Do';
    case TaskStatus.InProgress:
      return 'In Progress';
    case TaskStatus.Done:
      return 'Done';
    default:
      return status;
  }
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const clsx = (...classes: (string | boolean | undefined)[]): string => {
  return classes.filter(Boolean).join(' ');
};
