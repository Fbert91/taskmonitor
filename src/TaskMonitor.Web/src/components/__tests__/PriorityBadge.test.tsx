import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PriorityBadge } from '@/components/PriorityBadge';
import { TaskPriority } from '@/types';

describe('PriorityBadge', () => {
  it('renders high priority badge', () => {
    render(<PriorityBadge priority={TaskPriority.High} />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('renders medium priority badge', () => {
    render(<PriorityBadge priority={TaskPriority.Medium} />);
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('renders low priority badge', () => {
    render(<PriorityBadge priority={TaskPriority.Low} />);
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('applies correct styling for high priority', () => {
    const { container } = render(<PriorityBadge priority={TaskPriority.High} />);
    const badge = container.querySelector('span');
    expect(badge).toHaveClass('bg-red-100');
  });

  it('applies correct styling for medium priority', () => {
    const { container } = render(<PriorityBadge priority={TaskPriority.Medium} />);
    const badge = container.querySelector('span');
    expect(badge).toHaveClass('bg-yellow-100');
  });

  it('applies correct styling for low priority', () => {
    const { container } = render(<PriorityBadge priority={TaskPriority.Low} />);
    const badge = container.querySelector('span');
    expect(badge).toHaveClass('bg-green-100');
  });
});
