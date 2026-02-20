import { useUIStore } from '@/store/ui';
import { TaskPriority as TaskPriorityEnum, TaskStatus as TaskStatusEnum } from '@/types';

interface AdvancedSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdvancedSearch = ({ isOpen, onClose }: AdvancedSearchProps) => {
  const {
    searchQuery,
    setSearchQuery,
    filterPriority,
    setFilterPriority,
    filterStatus,
    setFilterStatus,
  } = useUIStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Advanced Search</h2>

        {/* Search Query */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Search by title or description
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter search term..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        {/* Filter by Priority */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Filter by priority
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filterPriority === null}
                onChange={() => setFilterPriority(null)}
                className="rounded"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">All priorities</span>
            </label>
            {Object.values(TaskPriorityEnum).map((priority) => (
              <label key={priority} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filterPriority === priority}
                  onChange={() => setFilterPriority(filterPriority === priority ? null : priority)}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{priority}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Filter by Status */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Filter by status
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filterStatus === null}
                onChange={() => setFilterStatus(null)}
                className="rounded"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">All statuses</span>
            </label>
            {Object.values(TaskStatusEnum).map((status) => (
              <label key={status} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filterStatus === status}
                  onChange={() => setFilterStatus(filterStatus === status ? null : status)}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{status}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => {
              setSearchQuery('');
              setFilterPriority(null);
              setFilterStatus(null);
            }}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-yellow-200 dark:bg-yellow-900 hover:bg-yellow-300 dark:hover:bg-yellow-800 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
};
