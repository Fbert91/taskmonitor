import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// TaskCard component - testing expected behavior
interface Task {
  id: number;
  title: string;
  description: string;
  status: number;
  priority: number;
  projectId: number;
}

const priorityLabels: Record<number, string> = { 0: 'Low', 1: 'Medium', 2: 'High', 3: 'Critical' };
const statusLabels: Record<number, string> = { 0: 'Todo', 1: 'In Progress', 2: 'Done', 3: 'Archived' };

const TaskCard = ({ task, onStatusChange, onComplete }: {
  task: Task;
  onStatusChange?: (id: number, status: number) => void;
  onComplete?: (id: number) => void;
}) => (
  <div data-testid={`task-card-${task.id}`} className="border rounded p-4">
    <h3 data-testid="task-title">{task.title}</h3>
    <p data-testid="task-description">{task.description}</p>
    <span data-testid="task-priority">{priorityLabels[task.priority]}</span>
    <span data-testid="task-status">{statusLabels[task.status]}</span>
    {task.status !== 2 && onComplete && (
      <button data-testid="complete-btn" onClick={() => onComplete(task.id)}>Complete</button>
    )}
    {task.status === 0 && onStatusChange && (
      <button data-testid="start-btn" onClick={() => onStatusChange(task.id, 1)}>Start</button>
    )}
  </div>
);

describe('TaskCard', () => {
  const mockTask: Task = {
    id: 1,
    title: 'Test Task',
    description: 'A test task description',
    status: 0,
    priority: 2,
    projectId: 1,
  };

  it('renders task title and description', () => {
    render(<TaskCard task={mockTask} />);
    expect(screen.getByTestId('task-title')).toHaveTextContent('Test Task');
    expect(screen.getByTestId('task-description')).toHaveTextContent('A test task description');
  });

  it('renders priority label', () => {
    render(<TaskCard task={mockTask} />);
    expect(screen.getByTestId('task-priority')).toHaveTextContent('High');
  });

  it('renders status label', () => {
    render(<TaskCard task={mockTask} />);
    expect(screen.getByTestId('task-status')).toHaveTextContent('Todo');
  });

  it('shows complete button for non-done tasks', () => {
    render(<TaskCard task={mockTask} onComplete={jest.fn()} />);
    expect(screen.getByTestId('complete-btn')).toBeInTheDocument();
  });

  it('hides complete button for done tasks', () => {
    const doneTask = { ...mockTask, status: 2 };
    render(<TaskCard task={doneTask} onComplete={jest.fn()} />);
    expect(screen.queryByTestId('complete-btn')).not.toBeInTheDocument();
  });

  it('calls onComplete when complete button clicked', () => {
    const onComplete = jest.fn();
    render(<TaskCard task={mockTask} onComplete={onComplete} />);
    fireEvent.click(screen.getByTestId('complete-btn'));
    expect(onComplete).toHaveBeenCalledWith(1);
  });

  it('shows start button for Todo tasks', () => {
    render(<TaskCard task={mockTask} onStatusChange={jest.fn()} />);
    expect(screen.getByTestId('start-btn')).toBeInTheDocument();
  });

  it('calls onStatusChange when start button clicked', () => {
    const onStatusChange = jest.fn();
    render(<TaskCard task={mockTask} onStatusChange={onStatusChange} />);
    fireEvent.click(screen.getByTestId('start-btn'));
    expect(onStatusChange).toHaveBeenCalledWith(1, 1);
  });

  it('renders different priority levels correctly', () => {
    const criticalTask = { ...mockTask, priority: 3 };
    render(<TaskCard task={criticalTask} />);
    expect(screen.getByTestId('task-priority')).toHaveTextContent('Critical');
  });
});
