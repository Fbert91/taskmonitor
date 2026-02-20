import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUIStore } from '@/store/ui';
import {
  useProjects,
  useProject,
  useCreateProject,
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from '@/api/queries';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Header } from '@/components/Header';
import { ProjectSidebar } from '@/components/ProjectSidebar';
import { KanbanBoard } from '@/components/KanbanBoard';
import { Dashboard } from '@/components/Dashboard';
import { BulkActions } from '@/components/BulkActions';
import { CreateTaskModal } from '@/components/modals/CreateTaskModal';
import { TaskDetailModal } from '@/components/modals/TaskDetailModal';
import { useFilteredTasks } from '@/hooks/useTasks';
import { exportTasksToCSV, exportTasksToJSON } from '@/utils/export';
import type { Task } from '@/types';
import { TaskStatus } from '@/types';
import '@/styles/index.css';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

function AppContent() {
  const {
    selectedProjectId,
    setSelectedProjectId,
    isDarkMode,
    isTaskModalOpen,
    openTaskModal,
    closeTaskModal,
    searchQuery,
    filterPriority,
    filterStatus,
    selectedTaskId,
    setSelectedTaskId,
    selectedTaskIds,
    toggleTaskSelection,
    clearTaskSelection,
    showSidebar,
  } = useUIStore();

  const [viewMode, setViewMode] = useState<'board' | 'dashboard'>('board');
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Queries
  const { data: projects, isLoading: isProjectsLoading } = useProjects();
  const { data: selectedProject } = useProject(selectedProjectId || '');
  const { data: tasks = [] } = useTasks(selectedProjectId || '');

  // Mutations
  const createProjectMutation = useCreateProject();
  const createTaskMutation = useCreateTask(selectedProjectId || '');
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  // Filter tasks with status filter
  const filteredTasksGetter = useFilteredTasks(tasks, searchQuery, filterPriority);
  let filteredTasks = filteredTasksGetter();

  // Apply status filter
  if (filterStatus) {
    filteredTasks = filteredTasks.filter((task) => task.status === filterStatus);
  }

  // Handle project selection
  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    clearTaskSelection();
  };

  // Handle create project
  const handleCreateProject = async (data: any) => {
    try {
      const result = await createProjectMutation.mutateAsync(data);
      handleSelectProject(result.id);
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  // Handle create task
  const handleCreateTask = async (data: any) => {
    try {
      await createTaskMutation.mutateAsync(data);
      closeTaskModal();
      clearTaskSelection();
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  };

  // Handle update task
  const handleUpdateTask = async (task: Task) => {
    try {
      await updateTaskMutation.mutateAsync(task);
      setSelectedTaskId(null);
      clearTaskSelection();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  // Handle delete task
  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTaskMutation.mutateAsync(taskId);
      setSelectedTaskId(null);
      if (selectedTaskIds.has(taskId)) {
        const newSet = new Set(selectedTaskIds);
        newSet.delete(taskId);
        // This would need to be updated to use a batch operation
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    setIsBulkDeleting(true);
    try {
      const deletePromises = Array.from(selectedTaskIds).map((taskId) =>
        deleteTaskMutation.mutateAsync(taskId)
      );
      await Promise.all(deletePromises);
      clearTaskSelection();
    } catch (error) {
      console.error('Failed to delete tasks:', error);
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Handle bulk priority update
  const handleBulkUpdatePriority = async (priority: string) => {
    try {
      const updatePromises = Array.from(selectedTaskIds).map((taskId) => {
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
          return updateTaskMutation.mutateAsync({
            ...task,
            priority: priority as any,
          });
        }
        return Promise.resolve();
      });
      await Promise.all(updatePromises);
      clearTaskSelection();
    } catch (error) {
      console.error('Failed to update tasks:', error);
    }
  };

  // Handle bulk status update
  const handleBulkUpdateStatus = async (status: string) => {
    try {
      const updatePromises = Array.from(selectedTaskIds).map((taskId) => {
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
          return updateTaskMutation.mutateAsync({
            ...task,
            status: status as TaskStatus,
          });
        }
        return Promise.resolve();
      });
      await Promise.all(updatePromises);
      clearTaskSelection();
    } catch (error) {
      console.error('Failed to update tasks:', error);
    }
  };

  // Handle task move (drag and drop)
  const handleTaskMove = async (taskId: string, newStatus: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      await handleUpdateTask({ ...task, status: newStatus });
    }
  };

  // Handle task click
  const handleTaskClick = (task: Task) => {
    setSelectedTaskId(task.id);
  };

  // Get selected task
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;

  // Handle export
  const handleExport = (format: 'csv' | 'json') => {
    if (format === 'csv') {
      exportTasksToCSV(filteredTasks, selectedProject?.name);
    } else {
      exportTasksToJSON(filteredTasks, selectedProject?.name);
    }
  };

  // Apply dark mode
  if (isDarkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      {showSidebar && (
        <ProjectSidebar
          projects={projects}
          isLoading={isProjectsLoading}
          onCreateProject={handleCreateProject}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          projectName={selectedProject?.name}
          onOpenCreateTask={openTaskModal}
          onExport={handleExport}
        />

        {/* View Mode Tabs */}
        {selectedProjectId && (
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6">
            <div className="flex gap-4">
              <button
                onClick={() => setViewMode('board')}
                className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                  viewMode === 'board'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
                }`}
                aria-label="Switch to board view"
              >
                📋 Board
              </button>
              <button
                onClick={() => setViewMode('dashboard')}
                className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                  viewMode === 'dashboard'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
                }`}
                aria-label="Switch to dashboard view"
              >
                📊 Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          {!selectedProjectId ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Welcome to TaskMonitor
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Select a project or create a new one to get started
                </p>
                <button
                  onClick={openTaskModal}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Create Your First Project
                </button>
              </div>
            </div>
          ) : viewMode === 'board' ? (
            <div className="p-6 h-full">
              <KanbanBoard
                tasks={filteredTasks}
                onTaskClick={handleTaskClick}
                onTaskMove={handleTaskMove}
                selectedTaskIds={selectedTaskIds}
                onTaskSelect={toggleTaskSelection}
              />
            </div>
          ) : (
            <Dashboard tasks={filteredTasks} projectName={selectedProject?.name} />
          )}
        </div>
      </div>

      {/* Bulk Actions */}
      <BulkActions
        selectedCount={selectedTaskIds.size}
        onDelete={handleBulkDelete}
        onUpdatePriority={handleBulkUpdatePriority}
        onUpdateStatus={handleBulkUpdateStatus}
        isLoading={isBulkDeleting}
      />

      {/* Modals */}
      <CreateTaskModal
        isOpen={isTaskModalOpen}
        onClose={closeTaskModal}
        projectId={selectedProjectId || ''}
        onCreateTask={handleCreateTask}
      />
      <TaskDetailModal
        isOpen={!!selectedTaskId && !isTaskModalOpen}
        onClose={() => setSelectedTaskId(null)}
        task={selectedTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />
    </div>
  );
}

export default App;
