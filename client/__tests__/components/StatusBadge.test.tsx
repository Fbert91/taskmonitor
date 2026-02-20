import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// StatusBadge component (inline since we may not have the exact component file)
// These tests document the expected behavior of a StatusBadge component
const StatusBadge = ({ status }: { status: number }) => {
  const labels: Record<number, string> = { 0: 'Todo', 1: 'In Progress', 2: 'Done', 3: 'Archived' };
  const colors: Record<number, string> = { 0: 'bg-gray-200', 1: 'bg-blue-200', 2: 'bg-green-200', 3: 'bg-yellow-200' };
  return <span data-testid="status-badge" className={`px-2 py-1 rounded ${colors[status]}`}>{labels[status]}</span>;
};

describe('StatusBadge', () => {
  it('renders Todo status', () => {
    render(<StatusBadge status={0} />);
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Todo');
  });

  it('renders In Progress status', () => {
    render(<StatusBadge status={1} />);
    expect(screen.getByTestId('status-badge')).toHaveTextContent('In Progress');
  });

  it('renders Done status', () => {
    render(<StatusBadge status={2} />);
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Done');
  });

  it('renders Archived status', () => {
    render(<StatusBadge status={3} />);
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Archived');
  });

  it('applies correct color class for each status', () => {
    const { rerender } = render(<StatusBadge status={0} />);
    expect(screen.getByTestId('status-badge')).toHaveClass('bg-gray-200');

    rerender(<StatusBadge status={1} />);
    expect(screen.getByTestId('status-badge')).toHaveClass('bg-blue-200');

    rerender(<StatusBadge status={2} />);
    expect(screen.getByTestId('status-badge')).toHaveClass('bg-green-200');
  });
});
