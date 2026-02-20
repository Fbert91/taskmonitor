import { useUIStore } from '@/store/ui';

interface BulkActionsProps {
  selectedCount: number;
  onDelete?: () => void;
  onUpdatePriority?: (priority: string) => void;
  onUpdateStatus?: (status: string) => void;
  isLoading?: boolean;
}

export const BulkActions = ({
  selectedCount,
  onDelete,
  onUpdatePriority,
  onUpdateStatus,
  isLoading = false,
}: BulkActionsProps) => {
  const { clearTaskSelection } = useUIStore();

  if (selectedCount === 0) {
    return null;
  }

  return (
    <div
      className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 flex items-center gap-4 border border-blue-200 dark:border-blue-800"
      role="region"
      aria-label="Bulk actions"
    >
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {selectedCount} task{selectedCount !== 1 ? 's' : ''} selected
      </span>

      <div className="flex gap-2">
        <select
          onChange={(e) => {
            if (e.target.value) {
              onUpdatePriority?.(e.target.value);
              e.target.value = '';
            }
          }}
          disabled={isLoading}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          aria-label="Update priority"
        >
          <option value="">Change Priority...</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select
          onChange={(e) => {
            if (e.target.value) {
              onUpdateStatus?.(e.target.value);
              e.target.value = '';
            }
          }}
          disabled={isLoading}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          aria-label="Update status"
        >
          <option value="">Change Status...</option>
          <option value="Todo">To Do</option>
          <option value="InProgress">In Progress</option>
          <option value="Done">Done</option>
        </select>

        <button
          onClick={() => {
            if (onDelete && confirm(`Delete ${selectedCount} task${selectedCount !== 1 ? 's' : ''}?`)) {
              onDelete();
            }
          }}
          disabled={isLoading}
          className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50"
          aria-label="Delete selected tasks"
        >
          🗑️ Delete
        </button>

        <button
          onClick={() => clearTaskSelection()}
          disabled={isLoading}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          aria-label="Clear selection"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
