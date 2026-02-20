import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIStore {
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
  
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  
  isTaskModalOpen: boolean;
  openTaskModal: () => void;
  closeTaskModal: () => void;
  
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  filterPriority: string | null;
  setFilterPriority: (priority: string | null) => void;
  
  filterStatus: string | null;
  setFilterStatus: (status: string | null) => void;
  
  filterProject: string | null;
  setFilterProject: (project: string | null) => void;
  
  selectedTaskIds: Set<string>;
  toggleTaskSelection: (id: string) => void;
  clearTaskSelection: () => void;
  
  isActivityLogOpen: boolean;
  openActivityLog: () => void;
  closeActivityLog: () => void;
  
  showSidebar: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      selectedProjectId: null,
      setSelectedProjectId: (id) => set({ selectedProjectId: id }),
      
      isDarkMode: false,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      
      selectedTaskId: null,
      setSelectedTaskId: (id) => set({ selectedTaskId: id }),
      
      isTaskModalOpen: false,
      openTaskModal: () => set({ isTaskModalOpen: true }),
      closeTaskModal: () => set({ isTaskModalOpen: false }),
      
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      filterPriority: null,
      setFilterPriority: (priority) => set({ filterPriority: priority }),
      
      filterStatus: null,
      setFilterStatus: (status) => set({ filterStatus: status }),
      
      filterProject: null,
      setFilterProject: (project) => set({ filterProject: project }),
      
      selectedTaskIds: new Set(),
      toggleTaskSelection: (id) =>
        set((state) => {
          const newSet = new Set(state.selectedTaskIds);
          if (newSet.has(id)) {
            newSet.delete(id);
          } else {
            newSet.add(id);
          }
          return { selectedTaskIds: newSet };
        }),
      clearTaskSelection: () => set({ selectedTaskIds: new Set() }),
      
      isActivityLogOpen: false,
      openActivityLog: () => set({ isActivityLogOpen: true }),
      closeActivityLog: () => set({ isActivityLogOpen: false }),
      
      showSidebar: true,
      toggleSidebar: () => set((state) => ({ showSidebar: !state.showSidebar })),
    }),
    {
      name: 'taskmonitor-ui-store',
      partialize: (state) => ({
        isDarkMode: state.isDarkMode,
        showSidebar: state.showSidebar,
      }),
    }
  )
);
