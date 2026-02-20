# TaskMonitor React Components - Documentation

## Overview

This document provides detailed documentation for all components in the TaskMonitor React application.

## Table of Contents

1. [Layout Components](#layout-components)
2. [Feature Components](#feature-components)
3. [Modal Components](#modal-components)
4. [Utility Components](#utility-components)
5. [Hooks](#hooks)

---

## Layout Components

### Header

The main application header with navigation and controls.

**Location:** `src/components/Header.tsx`

**Props:**
- `projectName?: string` - Name of the current project
- `onOpenCreateTask?: () => void` - Callback to open create task modal
- `onExport?: (format: 'csv' | 'json') => void` - Export handler

**Features:**
- Search bar for tasks
- Advanced search button (🔍)
- Export dropdown menu
- Create task button
- Dark mode toggle
- Sidebar toggle button
- Accessibility: ARIA labels on all interactive elements

**Usage:**
```tsx
<Header 
  projectName="My Project"
  onOpenCreateTask={() => setModalOpen(true)}
  onExport={(format) => exportTasks(format)}
/>
```

### ProjectSidebar

Sidebar for project navigation and creation.

**Location:** `src/components/ProjectSidebar.tsx`

**Props:**
- `projects?: Project[]` - List of projects
- `isLoading?: boolean` - Loading state
- `onCreateProject?: (data: any) => void` - Create project handler
- `selectedProjectId?: string` - Currently selected project

**Features:**
- Project list display
- Create project button
- Project selection
- Loading skeleton
- Keyboard navigation

---

## Feature Components

### TaskCard

Individual task card displayed in the Kanban board.

**Location:** `src/components/TaskCard.tsx`

**Props:**
- `task: Task` - Task object
- `onClick?: (task: Task) => void` - Click handler
- `onSelect?: (taskId: string, selected: boolean) => void` - Selection handler
- `isSelected?: boolean` - Selection state

**Features:**
- Task title, description, priority badge
- Estimated hours display
- Progress display (actual/estimated)
- Created date
- Selection checkbox for bulk operations
- Keyboard navigation (Enter, Space to select)
- Accessibility: aria-label for select

**Usage:**
```tsx
<TaskCard
  task={task}
  onClick={handleClick}
  onSelect={handleSelect}
  isSelected={isSelected}
/>
```

### KanbanBoard

Main Kanban board view with drag-and-drop.

**Location:** `src/components/KanbanBoard.tsx`

**Props:**
- `tasks: Task[]` - List of tasks to display
- `onTaskClick: (task: Task) => void` - Task click handler
- `onTaskMove?: (taskId: string, newStatus: TaskStatus) => void` - Drag handler
- `selectedTaskIds?: Set<string>` - Selected task IDs for bulk ops
- `onTaskSelect?: (taskId: string, selected: boolean) => void` - Selection handler

**Features:**
- Three columns: Todo, InProgress, Done
- Drag-and-drop task movement
- Task count per column
- Bulk selection support
- Empty state message
- Responsive layout

---

## Modal Components

### CreateTaskModal

Modal for creating new tasks.

**Location:** `src/components/modals/CreateTaskModal.tsx`

**Props:**
- `isOpen: boolean` - Modal visibility
- `onClose: () => void` - Close handler
- `projectId: string` - Project ID for new task
- `onCreateTask?: (data: Task) => void` - Create handler

**Features:**
- Form validation with error messages
- Title, description, priority, estimated hours fields
- Form error display (field-specific)
- API error display
- Loading state during submission
- Keyboard navigation and accessibility

**Validation:**
- Title: 3-255 characters, required
- Description: max 2000 characters
- Estimated hours: positive, < 1000

---

## Utility Components

### ErrorBoundary

Error boundary component that catches React errors.

**Location:** `src/components/ErrorBoundary.tsx`

**Props:**
- `children: ReactNode` - Child components

**Features:**
- Catches React errors in child tree
- Displays user-friendly error message
- Reload button to recover
- Dark mode support
- Accessibility: role="alert"

**Usage:**
```tsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

### BulkActions

Floating toolbar for bulk task operations.

**Location:** `src/components/BulkActions.tsx`

**Props:**
- `selectedCount: number` - Number of selected tasks
- `onDelete?: () => void` - Delete handler
- `onUpdatePriority?: (priority: string) => void` - Priority update handler
- `onUpdateStatus?: (status: string) => void` - Status update handler
- `isLoading?: boolean` - Loading state

**Features:**
- Floating bottom-center toolbar
- Selected count display
- Priority dropdown
- Status dropdown
- Delete button with confirmation
- Cancel/clear selection button
- Conditional rendering (hidden when no selection)
- Accessibility: aria-label on all controls

**Usage:**
```tsx
<BulkActions
  selectedCount={selectedTaskIds.size}
  onDelete={handleDelete}
  onUpdatePriority={handlePriority}
  onUpdateStatus={handleStatus}
  isLoading={isLoading}
/>
```

### AdvancedSearch

Advanced search and filter modal.

**Location:** `src/components/AdvancedSearch.tsx`

**Props:**
- `isOpen: boolean` - Modal visibility
- `onClose: () => void` - Close handler

**Features:**
- Search query input
- Priority filter (checkboxes)
- Status filter (checkboxes)
- Reset filters button
- Integrates with Zustand store
- Click-outside to close

**Usage:**
```tsx
<AdvancedSearch 
  isOpen={showSearch}
  onClose={() => setShowSearch(false)}
/>
```

### ActivityLog

Activity history viewer panel.

**Location:** `src/components/ActivityLog.tsx`

**Props:**
- `isOpen: boolean` - Panel visibility
- `onClose: () => void` - Close handler
- `activities: ActivityLogEntry[]` - List of activities
- `isLoading?: boolean` - Loading state

**Features:**
- Sliding panel from right side
- Activity list with time-relative formatting
- Empty state message
- Loading state
- Scrollable content area
- Close button

**Usage:**
```tsx
<ActivityLog
  isOpen={isOpen}
  onClose={onClose}
  activities={activityList}
  isLoading={false}
/>
```

### Skeletons

Loading skeleton components.

**Location:** `src/components/Skeletons.tsx`

**Available:**
- `TaskCardSkeleton` - Single task card skeleton
- `KanbanColumnSkeleton` - Column with 3 task skeletons
- `DashboardSkeleton` - Full dashboard layout
- `ListSkeleton` - List of items (configurable count)

**Usage:**
```tsx
{isLoading ? <TaskCardSkeleton /> : <TaskCard task={task} />}
```

---

## Hooks

### useFilteredTasks

Filter tasks by search query and priority.

**Location:** `src/hooks/useTasks.ts`

**Props:**
- `tasks: Task[]` - Tasks to filter
- `searchQuery: string` - Search query
- `priorityFilter: string | null` - Priority filter

**Returns:** `() => Task[]` - Function returning filtered tasks

**Usage:**
```tsx
const filteredTasksGetter = useFilteredTasks(tasks, searchQuery, priority);
const filteredTasks = filteredTasksGetter();
```

---

## Utilities

### validation.ts

Form validation utilities.

**Functions:**
- `validateTaskForm(data)` - Validate task form data
- `validateProjectForm(data)` - Validate project form data
- `getFieldError(errors, field)` - Get error message for field

**Usage:**
```tsx
const validation = validateTaskForm({ title, description, estimatedHours });
if (!validation.isValid) {
  setErrors(validation.errors);
}
```

### export.ts

Export utilities for tasks.

**Functions:**
- `exportTasksToCSV(tasks, projectName)` - Export as CSV
- `exportTasksToJSON(tasks, projectName)` - Export as JSON

**Usage:**
```tsx
exportTasksToCSV(filteredTasks, projectName);
exportTasksToJSON(filteredTasks, projectName);
```

### styling.ts

Styling and formatting utilities.

**Functions:**
- `formatDate(date)` - Format date string
- `getStatusLabel(status)` - Get label for status
- `getPriorityColor(priority)` - Get CSS color for priority

---

## Accessibility (a11y) Features

All components include:
- Proper ARIA labels and descriptions
- Keyboard navigation support
- Focus management
- Error announcement (aria-label, aria-describedby)
- Semantic HTML
- Color contrast compliance (WCAG 2.1 AA)
- Screen reader support

---

## Dark Mode

Dark mode is implemented using:
- Zustand store with localStorage persistence
- Tailwind's dark: prefix
- Conditional classList application
- Consistent theming across components

---

## Testing

Tests are located in `src/components/__tests__/` and `src/utils/__tests__/`

Run tests with:
```bash
npm test                 # Run all tests
npm test:coverage       # With coverage report
npm test:ui            # Interactive UI
```

---

## State Management

State is managed using Zustand with persistence middleware.

**Store:** `src/store/ui.ts`

**Persisted Properties:**
- `isDarkMode` - Dark mode preference
- `showSidebar` - Sidebar visibility

**Session Properties:**
- `selectedProjectId` - Currently selected project
- `selectedTaskId` - Currently viewed task
- `searchQuery` - Search input
- `filterPriority` - Priority filter
- `filterStatus` - Status filter
- `selectedTaskIds` - Bulk selection set

---

## Performance Considerations

- Task cards are memoized via `forwardRef`
- Drag-and-drop is optimized with DnD Kit
- Filtering is done client-side for responsiveness
- Skeletons reduce perceived loading time
- Dark mode doesn't cause rerender of entire tree

---

## Future Enhancements

- [ ] Task dependencies UI
- [ ] Recurring tasks
- [ ] Task assignments/users
- [ ] Real-time collaboration
- [ ] Advanced reporting
- [ ] Custom fields
- [ ] Webhooks and integrations
