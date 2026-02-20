import { useState } from 'react';
import type { Project } from '@/types';
import { useUIStore } from '@/store/ui';
import { CreateProjectModal } from './modals/CreateProjectModal';

interface ProjectSidebarProps {
  projects: Project[] | undefined;
  isLoading: boolean;
  onCreateProject?: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const ProjectSidebar = ({
  projects = [],
  isLoading,
  onCreateProject,
}: ProjectSidebarProps) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { selectedProjectId, setSelectedProjectId } = useUIStore();

  return (
    <>
      <div className="w-64 bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Projects
          </h2>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-3 rounded-lg transition-colors text-sm"
          >
            + New Project
          </button>
        </div>

        {/* Projects List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
              No projects yet
            </div>
          ) : (
            <ul className="space-y-2 p-4">
              {projects.map((project) => (
                <li key={project.id}>
                  <button
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                      selectedProjectId === project.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {project.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateProject={onCreateProject}
      />
    </>
  );
};
