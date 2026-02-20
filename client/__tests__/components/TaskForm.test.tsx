import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

interface TaskFormData {
  title: string;
  description: string;
  priority: number;
  projectId: number;
}

const TaskForm = ({ projects, onSubmit }: {
  projects: { id: number; name: string }[];
  onSubmit: (data: TaskFormData) => void;
}) => {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [priority, setPriority] = React.useState(1);
  const [projectId, setProjectId] = React.useState(projects[0]?.id ?? 0);
  const [error, setError] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    onSubmit({ title, description, priority, projectId });
    setTitle('');
    setDescription('');
  };

  return (
    <form data-testid="task-form" onSubmit={handleSubmit}>
      {error && <p data-testid="form-error">{error}</p>}
      <input data-testid="title-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" />
      <textarea data-testid="description-input" value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" />
      <select data-testid="priority-select" value={priority} onChange={e => setPriority(Number(e.target.value))}>
        <option value={0}>Low</option>
        <option value={1}>Medium</option>
        <option value={2}>High</option>
        <option value={3}>Critical</option>
      </select>
      <select data-testid="project-select" value={projectId} onChange={e => setProjectId(Number(e.target.value))}>
        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button data-testid="submit-btn" type="submit">Create Task</button>
    </form>
  );
};

describe('TaskForm', () => {
  const projects = [
    { id: 1, name: 'Project A' },
    { id: 2, name: 'Project B' },
  ];

  it('renders all form fields', () => {
    render(<TaskForm projects={projects} onSubmit={jest.fn()} />);
    expect(screen.getByTestId('title-input')).toBeInTheDocument();
    expect(screen.getByTestId('description-input')).toBeInTheDocument();
    expect(screen.getByTestId('priority-select')).toBeInTheDocument();
    expect(screen.getByTestId('project-select')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  });

  it('submits with correct data', async () => {
    const onSubmit = jest.fn();
    render(<TaskForm projects={projects} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByTestId('title-input'), { target: { value: 'New Task' } });
    fireEvent.change(screen.getByTestId('description-input'), { target: { value: 'Task desc' } });
    fireEvent.change(screen.getByTestId('priority-select'), { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('submit-btn'));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'New Task',
      description: 'Task desc',
      priority: 2,
      projectId: 1,
    });
  });

  it('shows error when title is empty', () => {
    const onSubmit = jest.fn();
    render(<TaskForm projects={projects} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByTestId('submit-btn'));

    expect(screen.getByTestId('form-error')).toHaveTextContent('Title is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('clears form after successful submit', () => {
    render(<TaskForm projects={projects} onSubmit={jest.fn()} />);

    fireEvent.change(screen.getByTestId('title-input'), { target: { value: 'New Task' } });
    fireEvent.change(screen.getByTestId('description-input'), { target: { value: 'Desc' } });
    fireEvent.click(screen.getByTestId('submit-btn'));

    expect(screen.getByTestId('title-input')).toHaveValue('');
    expect(screen.getByTestId('description-input')).toHaveValue('');
  });

  it('renders project options', () => {
    render(<TaskForm projects={projects} onSubmit={jest.fn()} />);
    const select = screen.getByTestId('project-select');
    expect(select).toContainHTML('Project A');
    expect(select).toContainHTML('Project B');
  });

  it('renders all priority options', () => {
    render(<TaskForm projects={projects} onSubmit={jest.fn()} />);
    const select = screen.getByTestId('priority-select');
    expect(select).toContainHTML('Low');
    expect(select).toContainHTML('Medium');
    expect(select).toContainHTML('High');
    expect(select).toContainHTML('Critical');
  });
});
