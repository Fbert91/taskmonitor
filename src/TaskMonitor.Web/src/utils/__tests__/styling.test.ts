import { describe, it, expect } from 'vitest';
import { getPriorityColor, getStatusColor, formatDate, clsx } from '@/utils/styling';
import { TaskPriority, TaskStatus } from '@/types';

describe('styling utilities', () => {
  describe('getPriorityColor', () => {
    it('returns red classes for high priority', () => {
      const color = getPriorityColor(TaskPriority.High);
      expect(color).toContain('red');
    });

    it('returns yellow classes for medium priority', () => {
      const color = getPriorityColor(TaskPriority.Medium);
      expect(color).toContain('yellow');
    });

    it('returns green classes for low priority', () => {
      const color = getPriorityColor(TaskPriority.Low);
      expect(color).toContain('green');
    });
  });

  describe('getStatusColor', () => {
    it('returns gray classes for todo status', () => {
      const color = getStatusColor(TaskStatus.Todo);
      expect(color).toContain('gray');
    });

    it('returns blue classes for in progress status', () => {
      const color = getStatusColor(TaskStatus.InProgress);
      expect(color).toContain('blue');
    });

    it('returns green classes for done status', () => {
      const color = getStatusColor(TaskStatus.Done);
      expect(color).toContain('green');
    });
  });

  describe('formatDate', () => {
    it('formats date correctly', () => {
      const date = new Date('2026-02-19').toISOString();
      const formatted = formatDate(date);
      expect(formatted).toContain('Feb');
      expect(formatted).toContain('19');
      expect(formatted).toContain('2026');
    });
  });

  describe('clsx', () => {
    it('joins classes correctly', () => {
      const result = clsx('bg-red-500', 'text-white', 'px-4');
      expect(result).toBe('bg-red-500 text-white px-4');
    });

    it('filters out falsy values', () => {
      const result = clsx('bg-red-500', false, 'text-white', undefined, 'px-4');
      expect(result).toBe('bg-red-500 text-white px-4');
    });

    it('handles empty input', () => {
      const result = clsx();
      expect(result).toBe('');
    });
  });
});
