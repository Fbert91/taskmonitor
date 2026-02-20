import { useState } from 'react';
import { useUIStore } from '@/store/ui';
import { AdvancedSearch } from './AdvancedSearch';

interface HeaderProps {
  projectName?: string;
  onOpenCreateTask?: () => void;
  onExport?: (format: 'csv' | 'json') => void;
}

export const Header = ({ projectName, onOpenCreateTask, onExport }: HeaderProps) => {
  const { isDarkMode, toggleDarkMode, searchQuery, setSearchQuery, toggleSidebar } = useUIStore();
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  return (
    <>
      <header
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700"
        role="banner"
      >
        <div className="px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-4">
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                aria-label="Toggle sidebar"
                title="Toggle sidebar"
              >
                ☰
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {projectName || 'TaskMonitor'}
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage your tasks efficiently
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                aria-label="Search tasks"
              />
              <button
                onClick={() => setShowAdvancedSearch(true)}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                title="Advanced search"
                aria-label="Open advanced search"
              >
                🔍
              </button>
            </div>

            {/* Export Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                title="Export tasks"
                aria-label="Export tasks"
              >
                📥
              </button>
              {showExportMenu && (
                <div className="absolute right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
                  <button
                    onClick={() => {
                      onExport?.('csv');
                      setShowExportMenu(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Export as CSV
                  </button>
                  <button
                    onClick={() => {
                      onExport?.('json');
                      setShowExportMenu(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 border-t border-gray-200 dark:border-gray-700"
                  >
                    Export as JSON
                  </button>
                </div>
              )}
            </div>

            {/* Create Task Button */}
            {onOpenCreateTask && (
              <button
                onClick={onOpenCreateTask}
                className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                aria-label="Create new task"
              >
                + New Task
              </button>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              title={isDarkMode ? 'Light mode' : 'Dark mode'}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Advanced Search Modal */}
      <AdvancedSearch isOpen={showAdvancedSearch} onClose={() => setShowAdvancedSearch(false)} />
    </>
  );
};
