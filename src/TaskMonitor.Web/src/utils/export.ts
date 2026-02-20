import type { Task } from '@/types';

export const exportTasksToCSV = (tasks: Task[], projectName?: string) => {
  const headers = [
    'Task ID',
    'Title',
    'Description',
    'Status',
    'Priority',
    'Estimated Hours',
    'Actual Hours',
    'Created Date',
    'Updated Date',
  ];

  const rows = tasks.map((task) => [
    task.id,
    `"${task.title.replace(/"/g, '""')}"`, // Escape quotes
    task.description ? `"${task.description.replace(/"/g, '""')}"` : '',
    task.status,
    task.priority,
    task.estimatedHours || '',
    task.actualHours || '',
    new Date(task.createdAt).toLocaleDateString(),
    new Date(task.updatedAt).toLocaleDateString(),
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `tasks-${projectName || 'export'}-${timestamp}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportTasksToJSON = (tasks: Task[], projectName?: string) => {
  const data = {
    exportDate: new Date().toISOString(),
    projectName: projectName || 'TaskMonitor Export',
    taskCount: tasks.length,
    tasks,
  };

  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `tasks-${projectName || 'export'}-${timestamp}.json`;

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
