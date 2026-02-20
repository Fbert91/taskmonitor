/**
 * Integration tests - testing component interactions and data flow
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// --- Integration: Task creation flow ---

interface Task {
  id: number;
  title: string;
  description: string;
  status: number;
  priority: number;
}

const TaskManager = () => {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [title, setTitle] = React.useState('');
  const [filter, setFilter] = React.useState<number | null>(null);

  const addTask = () => {
    if (!title.trim()) return;
    const newTask: Task = {
      id: Date.now(),
      title,
      description: '',
      status: 0,
      priority: 1,
    };
    setTasks(prev => [...prev, newTask]);
    setTitle('');
  };

  const moveTask = (id: number, newStatus: number) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  const filteredTasks = filter !== null ? tasks.filter(t => t.priority === filter) : tasks;
  const columns = [
    { status: 0, label: 'Todo' },
    { status: 1, label: 'In Progress' },
    { status: 2, label: 'Done' },
  ];

  return (
    <div>
      <div data-testid="add-section">
        <input data-testid="new-task-input" value={title} onChange={e => setTitle(e.target.value)} />
        <button data-testid="add-task-btn" onClick={addTask}>Add</button>
      </div>
      <div data-testid="filter-section">
        <button data-testid="filter-all" onClick={() => setFilter(null)}>All</button>
        <button data-testid="filter-high" onClick={() => setFilter(2)}>High</button>
        <button data-testid="filter-medium" onClick={() => setFilter(1)}>Medium</button>
      </div>
      <div data-testid="board">
        {columns.map(col => (
          <div key={col.status} data-testid={`col-${col.status}`}>
            <h3>{col.label}</h3>
            {filteredTasks.filter(t => t.status === col.status).map(task => (
              <div key={task.id} data-testid={`task-${task.id}`}>
                <span data-testid={`task-title-${task.id}`}>{task.title}</span>
                {task.status < 2 && (
                  <button
                    data-testid={`move-${task.id}`}
                    onClick={() => moveTask(task.id, task.status + 1)}
                  >
                    Move →
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div data-testid="task-count">{filteredTasks.length}</div>
    </div>
  );
};

describe('Integration: Task creation and board', () => {
  it('creates a task and shows it in Todo column', () => {
    render(<TaskManager />);

    fireEvent.change(screen.getByTestId('new-task-input'), { target: { value: 'My New Task' } });
    fireEvent.click(screen.getByTestId('add-task-btn'));

    expect(screen.getByTestId('col-0')).toHaveTextContent('My New Task');
    expect(screen.getByTestId('new-task-input')).toHaveValue('');
  });

  it('moves task from Todo to In Progress', () => {
    render(<TaskManager />);

    // Create task
    fireEvent.change(screen.getByTestId('new-task-input'), { target: { value: 'Move Me' } });
    fireEvent.click(screen.getByTestId('add-task-btn'));

    // Find and move
    const taskEl = screen.getByText('Move Me');
    const taskId = taskEl.getAttribute('data-testid')!.replace('task-title-', '');
    fireEvent.click(screen.getByTestId(`move-${taskId}`));

    expect(screen.getByTestId('col-1')).toHaveTextContent('Move Me');
    expect(screen.getByTestId('col-0')).not.toHaveTextContent('Move Me');
  });

  it('moves task through full workflow: Todo → InProgress → Done', () => {
    render(<TaskManager />);

    fireEvent.change(screen.getByTestId('new-task-input'), { target: { value: 'Full Flow' } });
    fireEvent.click(screen.getByTestId('add-task-btn'));

    const taskEl = screen.getByText('Full Flow');
    const taskId = taskEl.getAttribute('data-testid')!.replace('task-title-', '');

    // Todo → InProgress
    fireEvent.click(screen.getByTestId(`move-${taskId}`));
    expect(screen.getByTestId('col-1')).toHaveTextContent('Full Flow');

    // InProgress → Done
    fireEvent.click(screen.getByTestId(`move-${taskId}`));
    expect(screen.getByTestId('col-2')).toHaveTextContent('Full Flow');
  });

  it('does not add empty task', () => {
    render(<TaskManager />);
    fireEvent.click(screen.getByTestId('add-task-btn'));
    expect(screen.getByTestId('task-count')).toHaveTextContent('0');
  });

  it('filters tasks by priority', () => {
    render(<TaskManager />);

    // Add a medium-priority task (default)
    fireEvent.change(screen.getByTestId('new-task-input'), { target: { value: 'Medium Task' } });
    fireEvent.click(screen.getByTestId('add-task-btn'));

    // Filter by High - should show nothing
    fireEvent.click(screen.getByTestId('filter-high'));
    expect(screen.getByTestId('task-count')).toHaveTextContent('0');

    // Filter by Medium - should show the task
    fireEvent.click(screen.getByTestId('filter-medium'));
    expect(screen.getByTestId('task-count')).toHaveTextContent('1');

    // Show all
    fireEvent.click(screen.getByTestId('filter-all'));
    expect(screen.getByTestId('task-count')).toHaveTextContent('1');
  });
});
