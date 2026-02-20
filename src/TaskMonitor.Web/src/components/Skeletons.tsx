export const TaskCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 animate-pulse">
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-full"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-5/6"></div>
        <div className="flex gap-2 pt-2">
          <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded w-16"></div>
          <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded w-12"></div>
        </div>
      </div>
    </div>
  );
};

export const KanbanColumnSkeleton = () => {
  return (
    <div className="flex-shrink-0 w-80 bg-gray-100 dark:bg-gray-800 rounded-lg p-4 h-full">
      <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded w-24 mb-4"></div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <TaskCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};

export const DashboardSkeleton = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow animate-pulse"
          >
            <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-20 mb-2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-600 rounded w-12"></div>
          </div>
        ))}
      </div>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow animate-pulse h-96">
        <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-24 mb-4"></div>
        <div className="w-full h-80 bg-gray-200 dark:bg-gray-600 rounded"></div>
      </div>
    </div>
  );
};

export const ListSkeleton = ({ count = 5 }: { count?: number }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow animate-pulse"
        >
          <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4"></div>
        </div>
      ))}
    </div>
  );
};
