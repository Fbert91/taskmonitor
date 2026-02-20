import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

interface Project {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}

const ProjectList = ({ projects, filter }: { projects: Project[]; filter?: string }) => {
  const filtered = filter
    ? projects.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()))
    : projects;

  return (
    <div data-testid="project-list">
      {filtered.length === 0 ? (
        <p data-testid="empty-message">No projects found</p>
      ) : (
        filtered.map(p => (
          <div key={p.id} data-testid={`project-${p.id}`}>
            <h3 data-testid={`project-name-${p.id}`}>{p.name}</h3>
            <p data-testid={`project-desc-${p.id}`}>{p.description}</p>
          </div>
        ))
      )}
    </div>
  );
};

describe('ProjectList', () => {
  const projects: Project[] = [
    { id: 1, name: 'Alpha Project', description: 'First', isActive: true },
    { id: 2, name: 'Beta Project', description: 'Second', isActive: true },
    { id: 3, name: 'Gamma Release', description: 'Third', isActive: false },
  ];

  it('renders all projects', () => {
    render(<ProjectList projects={projects} />);
    expect(screen.getByTestId('project-1')).toBeInTheDocument();
    expect(screen.getByTestId('project-2')).toBeInTheDocument();
    expect(screen.getByTestId('project-3')).toBeInTheDocument();
  });

  it('filters by name', () => {
    render(<ProjectList projects={projects} filter="Alpha" />);
    expect(screen.getByTestId('project-1')).toBeInTheDocument();
    expect(screen.queryByTestId('project-2')).not.toBeInTheDocument();
    expect(screen.queryByTestId('project-3')).not.toBeInTheDocument();
  });

  it('filters case-insensitively', () => {
    render(<ProjectList projects={projects} filter="beta" />);
    expect(screen.getByTestId('project-2')).toBeInTheDocument();
  });

  it('shows empty message when no match', () => {
    render(<ProjectList projects={projects} filter="zzz" />);
    expect(screen.getByTestId('empty-message')).toHaveTextContent('No projects found');
  });

  it('shows empty message for empty list', () => {
    render(<ProjectList projects={[]} />);
    expect(screen.getByTestId('empty-message')).toBeInTheDocument();
  });

  it('filters with partial match', () => {
    render(<ProjectList projects={projects} filter="Project" />);
    expect(screen.getByTestId('project-1')).toBeInTheDocument();
    expect(screen.getByTestId('project-2')).toBeInTheDocument();
    expect(screen.queryByTestId('project-3')).not.toBeInTheDocument();
  });
});
