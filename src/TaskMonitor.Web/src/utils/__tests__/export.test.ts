import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { exportTasksToCSV, exportTasksToJSON } from '@/utils/export';
import type { Task } from '@/types';

describe('Export Utilities', () => {
  const mockTasks: Task[] = [
    {
      id: '1',
      projectId: 'proj-1',
      title: 'Test Task 1',
      description: 'Description 1',
      status: 'Todo',
      priority: 'High',
      estimatedHours: 5,
      actualHours: 3,
      createdAt: '2025-02-19T10:00:00Z',
      updatedAt: '2025-02-19T10:30:00Z',
    },
    {
      id: '2',
      projectId: 'proj-1',
      title: 'Test Task 2',
      description: 'Description with "quotes"',
      status: 'InProgress',
      priority: 'Medium',
      estimatedHours: 3,
      createdAt: '2025-02-19T11:00:00Z',
      updatedAt: '2025-02-19T11:30:00Z',
    },
  ];

  beforeEach(() => {
    // Mock document methods
    vi.spyOn(document, 'createElement').mockReturnValue({
      setAttribute: vi.fn(),
      click: vi.fn(),
      style: {},
    } as any);

    vi.spyOn(document.body, 'appendChild').mockImplementation(() => null as any);
    vi.spyOn(document.body, 'removeChild').mockImplementation(() => null as any);

    // Mock URL.createObjectURL
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('exportTasksToCSV', () => {
    it('should create an anchor element for download', () => {
      const createElementSpy = vi.spyOn(document, 'createElement');

      exportTasksToCSV(mockTasks, 'Test Project');

      expect(createElementSpy).toHaveBeenCalledWith('a');
    });

    it('should set download attribute with correct filename', () => {
      const setAttributeSpy = vi.fn();
      vi.spyOn(document, 'createElement').mockReturnValue({
        setAttribute: setAttributeSpy,
        click: vi.fn(),
        style: {},
      } as any);

      exportTasksToCSV(mockTasks, 'MyProject');

      const downloadCalls = setAttributeSpy.mock.calls.filter(
        (call: any[]) => call[0] === 'download'
      );
      expect(downloadCalls.length).toBeGreaterThan(0);
      const filename = downloadCalls[0][1];
      expect(filename).toContain('MyProject');
      expect(filename).toContain('.csv');
    });
  });

  describe('exportTasksToJSON', () => {
    it('should create an anchor element for download', () => {
      const createElementSpy = vi.spyOn(document, 'createElement');

      exportTasksToJSON(mockTasks, 'Test Project');

      expect(createElementSpy).toHaveBeenCalledWith('a');
    });

    it('should set download attribute with correct filename', () => {
      const setAttributeSpy = vi.fn();
      vi.spyOn(document, 'createElement').mockReturnValue({
        setAttribute: setAttributeSpy,
        click: vi.fn(),
        style: {},
      } as any);

      exportTasksToJSON(mockTasks, 'MyProject');

      const downloadCalls = setAttributeSpy.mock.calls.filter(
        (call: any[]) => call[0] === 'download'
      );
      expect(downloadCalls.length).toBeGreaterThan(0);
      const filename = downloadCalls[0][1];
      expect(filename).toContain('MyProject');
      expect(filename).toContain('.json');
    });
  });
});
