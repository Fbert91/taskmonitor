import type { Task } from '@/types';
import { PriorityBadge } from './PriorityBadge';
import { formatDate } from '@/utils/styling';
import { forwardRef } from 'react';

interface TaskCardProps {
  task: Task;
  onClick?: (task: Task) => void;
  onSelect?: (taskId: string, selected: boolean) => void;
  isSelected?: boolean;
}

export const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(
  ({ task, onClick, onSelect, isSelected = false }, ref) => {
    const handleClick = () => {
      onClick?.(task);
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      e.stopPropagation();
      onSelect?.(task.id, e.target.checked);
    };

    return (
      <div
        ref={ref}
        onClick={handleClick}
        className={`bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm border-2 cursor-pointer hover:shadow-md transition-shadow ${
          isSelected
            ? 'border-blue-500 dark:border-blue-400'
            : 'border-gray-200 dark:border-gray-600'
        }`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={handleCheckboxChange}
              className="mt-1 rounded cursor-pointer"
              aria-label={`Select task: ${task.title}`}
            />
            <h4 className="font-semibold text-sm text-gray-900 dark:text-white truncate flex-1">
              {task.title}
            </h4>
          </div>

          {task.description && (
            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 pl-6">
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pl-6">
            <PriorityBadge priority={task.priority} />

            {task.estimatedHours && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ⏱ {task.estimatedHours}h
              </span>
            )}
          </div>

          {task.estimatedHours && task.actualHours && (
            <div className="text-xs text-gray-600 dark:text-gray-400 pl-6">
              <span>{task.actualHours}h / {task.estimatedHours}h</span>
            </div>
          )}

          <div className="text-xs text-gray-400 dark:text-gray-500 pl-6">
            {formatDate(task.createdAt)}
          </div>
        </div>
      </div>
    );
  }
);

TaskCard.displayName = 'TaskCard';
