# TaskMonitor Web Frontend

A modern React + TypeScript web application for managing projects and tasks with a Kanban board, real-time updates, and comprehensive dashboard.

## Features

✨ **Project Management**
- Create and manage multiple projects
- Project selection with sidebar navigation
- Project overview statistics

📋 **Kanban Board**
- Three-column board: To Do, In Progress, Done
- Drag-and-drop task management (dnd-kit)
- Real-time task updates
- Task cards with priority badges and time estimates

✅ **Task Management**
- Create tasks with title, description, priority, and time estimates
- Edit task details and track actual hours
- Delete tasks with confirmation
- Task search and filtering by priority
- Visual priority indicators (Low/Medium/High)

📊 **Dashboard & Analytics**
- Task status distribution pie chart
- Hours tracking: estimated vs actual
- Completion percentage tracker
- Project statistics and metrics
- Visual task status overview

🎨 **UI/UX**
- Dark mode toggle
- Responsive design (desktop, tablet, mobile)
- Smooth animations and transitions
- Intuitive navigation
- Clean, modern interface with TailwindCSS

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **TailwindCSS** - Utility-first CSS framework
- **React Query** - Server state management
- **Zustand** - Client state management
- **dnd-kit** - Drag-and-drop functionality
- **Recharts** - Data visualization
- **Vitest** - Testing framework
- **React Testing Library** - Component testing

## Prerequisites

- Node.js 18+ 
- npm or yarn
- TaskMonitor API running on http://localhost:5000

## Installation

1. **Clone the repository**
```bash
cd /root/.openclaw/workspace/TaskMonitor/src/TaskMonitor.Web
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env.local
```

Edit `.env.local` if your API is running on a different address:
```env
VITE_API_URL=http://localhost:5000/api
```

## Development

### Run development server
```bash
npm run dev
```

The app will be available at http://localhost:5173

### Build for production
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

## Testing

### Run all tests
```bash
npm run test
```

### Run tests with UI
```bash
npm run test:ui
```

### Generate coverage report
```bash
npm run test:coverage
```

## Project Structure

```
src/
├── components/          # React components
│   ├── modals/         # Modal components
│   ├── __tests__/      # Component tests
│   ├── Header.tsx
│   ├── KanbanBoard.tsx
│   ├── Dashboard.tsx
│   └── ...
├── api/                # API integration (React Query hooks)
│   └── queries.ts      # API endpoints and mutations
├── store/              # Zustand stores
│   └── ui.ts          # UI state management
├── hooks/              # Custom React hooks
│   └── useTasks.ts    # Task-related hooks
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   ├── styling.ts      # Color and formatting utilities
│   └── __tests__/      # Utility tests
├── styles/             # Global styles
│   └── index.css      # Tailwind imports
├── test/               # Test setup
│   └── setup.ts       # Vitest configuration
├── App.tsx             # Main app component
└── main.tsx           # Entry point
```

## Key Components

### Header
- Project name display
- Search functionality
- Create task button
- Dark mode toggle

### ProjectSidebar
- List of all projects
- Create new project button
- Project selection
- Active project highlighting

### KanbanBoard
- Three-column layout (Todo, In Progress, Done)
- Drag-and-drop task reordering
- Task cards with metadata
- Task click to view/edit

### Dashboard
- Task status pie chart
- Hours comparison bar chart
- Completion percentage
- Time tracking metrics

### Modals
- Create Project Modal
- Create Task Modal
- Task Detail Modal (view, edit, delete)

## API Integration

The app connects to a TaskMonitor API with the following endpoints:

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/projects/:projectId/tasks` - Get project tasks
- `GET /api/tasks/:id` - Get task details
- `POST /api/projects/:projectId/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Statistics
- `GET /api/projects/:projectId/stats` - Get project statistics

## State Management

### UI Store (Zustand)
```typescript
- selectedProjectId: Current active project
- isDarkMode: Dark mode toggle state
- selectedTaskId: Currently selected task
- isTaskModalOpen: Task creation modal state
- searchQuery: Task search query
- filterPriority: Task priority filter
```

## Styling

The app uses TailwindCSS for styling with custom extensions:
- Priority colors: Low (green), Medium (yellow), High (red)
- Status colors: Todo (gray), In Progress (blue), Done (green)
- Dark mode support with `dark:` prefixes

## Performance Optimizations

- React Query for efficient server state management
- Lazy loading of components
- Memoized hooks to prevent unnecessary re-renders
- Optimized bundle with Vite

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### API Connection Issues
- Ensure the TaskMonitor API is running on http://localhost:5000
- Check the VITE_API_URL in `.env.local`
- Check browser console for CORS errors

### Dark Mode Not Working
- Clear browser cache
- Ensure `dark` class is properly applied to HTML element

### Drag-and-Drop Not Working
- Check that dnd-kit is properly installed
- Ensure tasks have unique IDs

## Contributing

1. Create a feature branch
2. Make your changes
3. Add/update tests
4. Submit a pull request

## Future Enhancements

- [ ] Subtask support
- [ ] Task comments and activity log
- [ ] Team collaboration features
- [ ] Advanced filtering and sorting
- [ ] Custom project templates
- [ ] Time tracking integration
- [ ] Export to CSV/PDF
- [ ] Mobile app version

## License

This project is part of TaskMonitor and follows the same license.

## Support

For issues and questions, please refer to the main TaskMonitor repository documentation.

---

Built with ❤️ using React and modern web technologies.
