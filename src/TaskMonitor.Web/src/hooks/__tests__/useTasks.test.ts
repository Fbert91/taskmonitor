import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTasksByStatus, useTaskStats, useFilteredTasks } from '@/hooks/useTasks';
import type { Task } from '@/types';
import { TaskStatus, TaskPriority } from '@/types';

// Mock data
const mockTasks: Task[] = [
  {
    id: '1',
    projectId: 'proj1',
    title: 'Task 1',
    status: TaskStatus.Todo,
    priority: TaskPriority.High,
    estimatedHours: 2,
    actualHours: 1,
    createdAt: '2026-02-19T00:00:00Z',
    updatedAt: '2026-02-19T00:00:00Z',
  },
  {
    id: '2',
    projectId: 'proj1',
    title: 'Task 2',
    status: TaskStatus.InProgress,
    priority: TaskPriority.Medium,
    estimatedHours: 4,
    createdAt: '2026-02-19T00:00:00Z',
    updatedAt: '2026-02-19T00:00:00Z',
  },
  {
    id: '3',
    projectId: 'proj1',
    title: 'Task 3',
    status: TaskStatus.Done,
    priority: TaskPriority.Low,
    estimatedHours: 1,
    actualHours: 1.5,
    createdAt: '2026-02-19T00:00:00Z',
    updatedAt: '2026-02-19T00:00:00Z',
  },
];

describe('useTasks hooks', () => {
  describe('useTasksByStatus', () => {
    it('groups tasks by status', () => {
      const { result } = renderHook(() => useTasksByStatus(mockTasks));
      const grouped = result.current();

      expect(grouped[TaskStatus.Todo]).toHaveLength(1);
      expect(grouped[TaskStatus.InProgress]).toHaveLength(1);
      expect(grouped[TaskStatus.Done]).toHaveLength(1);
    });

    it('returns correct tasks for each status', () => {
      const { result } = renderHook(() => useTasksByStatus(mockTasks));
      const grouped = result.current();

      expect(grouped[TaskStatus.Todo][0].title).toBe('Task 1');
      expect(grouped[TaskStatus.InProgress][0].title).toBe('Task 2');
      expect(grouped[TaskStatus.Done][0].title).toBe('Task 3');
    });
  });

  describe('useTaskStats', () => {
    it('calculates correct statistics', () => {
      const { result } = renderHook(() => useTaskStats(mockTasks));
      const stats = result.current();

      expect(stats.total).toBe(3);
      expect(stats.completed).toBe(1);
      expect(stats.inProgress).toBe(1);
      expect(stats.todo).toBe(1);
      expect(stats.completionPercentage).toBe(33);
    });

    it('calculates hours correctly', () => {
      const { result } = renderHook(() => useTaskStats(mockTasks));
      const stats = result.current();

      expect(stats.totalEstimated).toBe(7);
      expect(stats.totalActual).toBe(2.5);
    });

    it('handles empty task list', () => {
      const { result } = renderHook(() => useTaskStats([]));
      const stats = result.current();

      expect(stats.total).toBe(0);
      expect(stats.completionPercentage).toBe(0);
    });
  });

  describe('useFilteredTasks', () => {
    it('filters tasks by search query', () => {
      const { result } = renderHook(() => useFilteredTasks(mockTasks, 'Task 1', null));
      const filtered = result.current();

      expect(filtered).toHaveLength(1);
      expect(filtered[0].title).toBe('Task 1');
    });

    it('filters tasks by priority', () => {
      const { result } = renderHook(() => useFilteredTasks(mockTasks, '', TaskPriority.High));
      const filtered = result.current();

      expect(filtered).toHaveLength(1);
      expect(filtered[0].priority).toBe(TaskPriority.High);
    });

    it('filters by both search and priority', () => {
      const { result } = renderHook(() => useFilteredTasks(mockTasks, 'task', TaskPriority.Medium));
      const filtered = result.current();

      expect(filtered).toHaveLength(1);
      expect(filtered[0].title).toBe('Task 2');
    });

    it('returns all tasks when no filters applied', () => {
      const { result } = renderHook(() => useFilteredTasks(mockTasks, '', null));
      const filtered = result.current();

      expect(filtered).toHaveLength(3);
    });
  });
});
