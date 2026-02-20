import { useState } from 'react';
import type { Task } from '@/types';
import { TaskStatus, TaskPriority } from '@/types';
import { Modal } from './Modal';
import { validateTaskForm, getFieldError } from '@/utils/validation';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  onCreateTask?: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const CreateTaskModal = ({
  isOpen,
  onClose,
  projectId,
  onCreateTask,
}: CreateTaskModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<string>(TaskPriority.Medium);
  const [estimatedHours, setEstimatedHours] = useState<number | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Array<{ field: string; message: string }>>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setApiError(null);

    // Validate form
    const validation = validateTaskForm({ title, description, estimatedHours });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateTask?.({
        projectId,
        title,
        description: description || undefined,
        priority: priority as typeof TaskPriority.Medium,
        estimatedHours: estimatedHours ? Number(estimatedHours) : undefined,
        status: TaskStatus.Todo,
      });
      setTitle('');
      setDescription('');
      setPriority(TaskPriority.Medium);
      setEstimatedHours(undefined);
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create task';
      setApiError(message);
      console.error('Failed to create task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Task" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* API Error */}
        {apiError && (
          <div
            className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
            role="alert"
          >
            <p className="text-sm text-red-600 dark:text-red-400">{apiError}</p>
          </div>
        )}

        {/* Title */}
        <div>
          <label
            htmlFor="task-title"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Task Title <span className="text-red-500">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              getFieldError(errors, 'title')
                ? 'border-red-500 dark:border-red-500'
                : 'border-gray-300 dark:border-gray-600'
            }`}
            aria-describedby="title-error"
            disabled={isSubmitting}
            autoFocus
          />
          {getFieldError(errors, 'title') && (
            <p id="title-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
              {getFieldError(errors, 'title')}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="task-description"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              getFieldError(errors, 'description')
                ? 'border-red-500 dark:border-red-500'
                : 'border-gray-300 dark:border-gray-600'
            }`}
            aria-describedby="description-error"
            disabled={isSubmitting}
          />
          {getFieldError(errors, 'description') && (
            <p id="description-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
              {getFieldError(errors, 'description')}
            </p>
          )}
        </div>

        {/* Priority & Estimated Hours */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="task-priority"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isSubmitting}
            >
              <option value={TaskPriority.Low}>Low</option>
              <option value={TaskPriority.Medium}>Medium</option>
              <option value={TaskPriority.High}>High</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-estimated-hours"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Estimated Hours
            </label>
            <input
              id="task-estimated-hours"
              type="number"
              value={estimatedHours ?? ''}
              onChange={(e) =>
                setEstimatedHours(e.target.value ? parseFloat(e.target.value) : undefined)
              }
              placeholder="e.g., 2.5"
              min="0"
              step="0.5"
              className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                getFieldError(errors, 'estimatedHours')
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
              aria-describedby="estimated-hours-error"
              disabled={isSubmitting}
            />
            {getFieldError(errors, 'estimatedHours') && (
              <p
                id="estimated-hours-error"
                className="mt-1 text-sm text-red-600 dark:text-red-400"
              >
                {getFieldError(errors, 'estimatedHours')}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            disabled={isSubmitting || !title.trim()}
            aria-busy={isSubmitting}
          >
            {isSubmitting && <span className="animate-spin">⏳</span>}
            {isSubmitting ? 'Creating...' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
