import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface Task {
  id: number;
  title: string;
  status: number;
  priority: number;
}

const columns = [
  { status: 0, label: 'Todo' },
  { status: 1, label: 'In Progress' },
  { status: 2, label: 'Done' },
];

const TaskBoard = ({ tasks }: { tasks: Task[] }) => (
  <div data-testid="task-board" className="flex gap-4">
    {columns.map(col => (
      <div key={col.status} data-testid={`column-${col.status}`}>
        <h2 data-testid={`column-header-${col.status}`}>{col.label}</h2>
        <div data-testid={`column-tasks-${col.status}`}>
          {tasks.filter(t => t.status === col.status).map(task => (
            <div key={task.id} data-testid={`board-task-${task.id}`}>{task.title}</div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

describe('TaskBoard', () => {
  const tasks: Task[] = [
    { id: 1, title: 'Todo Task', status: 0, priority: 1 },
    { id: 2, title: 'Active Task', status: 1, priority: 2 },
    { id: 3, title: 'Done Task', status: 2, priority: 0 },
    { id: 4, title: 'Another Todo', status: 0, priority: 3 },
  ];

  it('renders three columns', () => {
    render(<TaskBoard tasks={tasks} />);
    expect(screen.getByTestId('column-0')).toBeInTheDocument();
    expect(screen.getByTestId('column-1')).toBeInTheDocument();
    expect(screen.getByTestId('column-2')).toBeInTheDocument();
  });

  it('renders column headers', () => {
    render(<TaskBoard tasks={tasks} />);
    expect(screen.getByTestId('column-header-0')).toHaveTextContent('Todo');
    expect(screen.getByTestId('column-header-1')).toHaveTextContent('In Progress');
    expect(screen.getByTestId('column-header-2')).toHaveTextContent('Done');
  });

  it('places tasks in correct columns', () => {
    render(<TaskBoard tasks={tasks} />);

    const todoCol = screen.getByTestId('column-tasks-0');
    expect(todoCol).toHaveTextContent('Todo Task');
    expect(todoCol).toHaveTextContent('Another Todo');

    const inProgressCol = screen.getByTestId('column-tasks-1');
    expect(inProgressCol).toHaveTextContent('Active Task');

    const doneCol = screen.getByTestId('column-tasks-2');
    expect(doneCol).toHaveTextContent('Done Task');
  });

  it('renders empty board with no tasks', () => {
    render(<TaskBoard tasks={[]} />);
    expect(screen.getByTestId('task-board')).toBeInTheDocument();
    expect(screen.getByTestId('column-tasks-0')).toBeEmptyDOMElement();
    expect(screen.getByTestId('column-tasks-1')).toBeEmptyDOMElement();
    expect(screen.getByTestId('column-tasks-2')).toBeEmptyDOMElement();
  });

  it('does not show tasks in wrong columns', () => {
    render(<TaskBoard tasks={tasks} />);
    const doneCol = screen.getByTestId('column-tasks-2');
    expect(doneCol).not.toHaveTextContent('Todo Task');
    expect(doneCol).not.toHaveTextContent('Active Task');
  });
});
