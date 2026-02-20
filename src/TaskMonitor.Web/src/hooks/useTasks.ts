import { useCallback } from 'react';
import type { Task } from '@/types';
import { TaskStatus } from '@/types';

/**
 * Hook for grouping tasks by status
 */
export const useTasksByStatus = (tasks: Task[]) => {
  return useCallback(() => {
    return {
      [TaskStatus.Todo]: tasks.filter((t) => t.status === TaskStatus.Todo),
      [TaskStatus.InProgress]: tasks.filter((t) => t.status === TaskStatus.InProgress),
      [TaskStatus.Done]: tasks.filter((t) => t.status === TaskStatus.Done),
    };
  }, [tasks]);
};

/**
 * Hook for calculating task statistics
 */
export const useTaskStats = (tasks: Task[]) => {
  return useCallback(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === TaskStatus.Done).length;
    const inProgress = tasks.filter((t) => t.status === TaskStatus.InProgress).length;
    const todo = tasks.filter((t) => t.status === TaskStatus.Todo).length;

    const totalEstimated = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
    const totalActual = tasks.reduce((sum, t) => sum + (t.actualHours || 0), 0);

    return {
      total,
      completed,
      inProgress,
      todo,
      completionPercentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      totalEstimated,
      totalActual,
    };
  }, [tasks]);
};

/**
 * Hook for filtering tasks by search and priority
 */
export const useFilteredTasks = (
  tasks: Task[],
  searchQuery: string,
  filterPriority: string | null
) => {
  return useCallback(() => {
    let filtered = tasks;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    if (filterPriority) {
      filtered = filtered.filter((t) => t.priority === filterPriority);
    }

    return filtered;
  }, [tasks, searchQuery, filterPriority]);
};
