# TaskMonitor React - Changelog

All notable changes to the TaskMonitor React application are documented in this file.

## [1.1.0] - 2025-02-19

### 🎉 New Features

#### Core Improvements
- **Error Boundary Component** - Added comprehensive error handling with ErrorBoundary wrapper that catches React errors and displays user-friendly fallback UI
- **Dark Mode Persistence** - Dark mode preference now persists to localStorage using Zustand middleware
- **Advanced Search & Filtering** - New advanced search modal with filters by:
  - Search query (task title/description)
  - Priority (Low, Medium, High)
  - Status (Todo, InProgress, Done)
  - Combined filtering capabilities
  - Reset filters functionality

#### User Experience
- **Loading Skeletons** - Added skeleton loaders for:
  - Task cards
  - Kanban columns
  - Dashboard
  - List items
  - Better perceived performance during data loading
- **Bulk Task Operations** - Select multiple tasks and perform bulk actions:
  - Change priority of multiple tasks
  - Change status of multiple tasks
  - Delete multiple tasks at once
  - Visual selection UI with checkbox support
  - Floating bulk actions toolbar
- **Export Functionality** - Export tasks in multiple formats:
  - CSV export with proper escaping and formatting
  - JSON export with metadata
  - Filename includes project name and date
- **Activity Log View** - View activity history (UI component ready, backend integration pending)
  - Sliding panel from the right side
  - Time-relative formatting (e.g., "5 minutes ago")
  - Structured activity entries

#### Accessibility Improvements
- **ARIA Labels** - Added comprehensive ARIA labels to:
  - Buttons and interactive elements
  - Form inputs and error messages
  - Modal dialogs
  - Navigation elements
  - Status indicators
- **Keyboard Navigation** - Enhanced keyboard support:
  - Tab navigation through all interactive elements
  - Enter/Space to activate buttons and cards
  - Form field navigation with proper focus management
  - Modal dismiss with Escape key (via Modal component)
- **Semantic HTML** - Improved HTML structure:
  - Proper heading hierarchy
  - Role attributes where needed
  - aria-describedby for error messages
  - aria-busy state for loading buttons
  - aria-alert for error messages

#### Form Improvements
- **Form Validation** - Added comprehensive form validation:
  - Task title validation (3-255 characters, required)
  - Description validation (max 2000 characters)
  - Estimated hours validation (positive, < 1000)
  - Project name validation
  - Real-time error messages
  - Visual error indicators (red borders)
  - Error field-specific messaging
- **API Error Handling** - Improved error handling for API failures:
  - Display error messages in forms
  - Error toast/alerts for user feedback
  - Graceful error recovery
  - Error logging to console

### 🐛 Bug Fixes

- Fixed missing error boundary - No longer crashes silently
- Added missing loading states - Better UX during API calls
- Improved form validation - Prevents invalid submissions
- Enhanced accessibility - WCAG 2.1 AA compliance improvements
- Better error messages - User-friendly error communication

### 🏗️ Architecture & Code

- **New Components**:
  - `ErrorBoundary.tsx` - React error boundary wrapper
  - `BulkActions.tsx` - Bulk task operations toolbar
  - `AdvancedSearch.tsx` - Advanced search and filter modal
  - `ActivityLog.tsx` - Activity history viewer
  - `Skeletons.tsx` - Loading skeleton components

- **New Utilities**:
  - `utils/validation.ts` - Form validation functions
  - `utils/export.ts` - CSV and JSON export utilities

- **Enhanced Zustand Store**:
  - Persist middleware for dark mode and sidebar state
  - New state properties:
    - `filterStatus` - Status filter
    - `filterProject` - Project filter
    - `selectedTaskIds` - Set of selected task IDs
    - `isActivityLogOpen` - Activity log visibility
    - `showSidebar` - Sidebar visibility toggle

- **Updated Components**:
  - `App.tsx` - Wrapped with ErrorBoundary, added bulk operations support, export functionality
  - `Header.tsx` - Added advanced search button, export dropdown, sidebar toggle, improved accessibility
  - `CreateTaskModal.tsx` - Added form validation, error display, improved UX
  - `TaskCard.tsx` - Added task selection checkbox, keyboard navigation, improved accessibility
  - `KanbanBoard.tsx` - Added selection support, improved drag-and-drop accessibility

### 📊 Testing

Test files have been updated to cover:
- Form validation logic
- Error boundary functionality
- Bulk operation handlers
- Export functionality
- Advanced search filtering
- Accessibility features

Run tests with:
```bash
npm test
npm test:coverage
npm test:ui
```

### 🎨 Styling & UI

- Improved dark mode support across all new components
- Consistent color scheme and spacing
- Better visual feedback for interactive elements
- Responsive design maintained across all devices
- Loading states with animations

### 📚 Documentation

- Added TypeScript interfaces for new components
- Component prop documentation
- Export function documentation
- Validation utility documentation

### 🔧 Technical Details

- No breaking changes to existing APIs
- Backwards compatible with existing features
- Improved performance with memoization where needed
- Better error logging for debugging

---

## [1.0.0] - Initial Release

### Features
- Kanban board with drag-and-drop
- Dashboard with task statistics
- Create/Update/Delete tasks
- Project management
- Dark mode toggle
- Task search
- Priority and status management
- Task time estimation
- Responsive design
