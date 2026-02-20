import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '@/components/Header';

// Mock Zustand store
vi.mock('@/store/ui', () => ({
  useUIStore: () => ({
    isDarkMode: false,
    toggleDarkMode: vi.fn(),
    searchQuery: '',
    setSearchQuery: vi.fn(),
  }),
}));

describe('Header', () => {
  it('renders header with project name', () => {
    render(<Header projectName="Test Project" />);
    expect(screen.getByText('Test Project')).toBeInTheDocument();
  });

  it('renders default title when no project name provided', () => {
    render(<Header />);
    expect(screen.getByText('TaskMonitor')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<Header />);
    expect(screen.getByPlaceholderText('Search tasks...')).toBeInTheDocument();
  });

  it('renders create task button when callback provided', () => {
    render(<Header onOpenCreateTask={() => {}} />);
    expect(screen.getByText('+ New Task')).toBeInTheDocument();
  });

  it('does not render create task button when callback not provided', () => {
    render(<Header />);
    expect(screen.queryByText('+ New Task')).not.toBeInTheDocument();
  });

  it('renders dark mode toggle button', () => {
    render(<Header />);
    const button = screen.getByTitle('Dark mode');
    expect(button).toBeInTheDocument();
  });

  it('calls onOpenCreateTask when button is clicked', async () => {
    const handleOpenCreateTask = vi.fn();
    const user = userEvent.setup();
    render(<Header onOpenCreateTask={handleOpenCreateTask} />);
    
    const button = screen.getByText('+ New Task');
    await user.click(button);
    
    expect(handleOpenCreateTask).toHaveBeenCalled();
  });
});
