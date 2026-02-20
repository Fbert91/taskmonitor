import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BulkActions } from '@/components/BulkActions';

// Mock the useUIStore
vi.mock('@/store/ui', () => ({
  useUIStore: () => ({
    clearTaskSelection: vi.fn(),
  }),
}));

describe('BulkActions', () => {
  const mockOnDelete = vi.fn();
  const mockOnUpdatePriority = vi.fn();
  const mockOnUpdateStatus = vi.fn();

  it('should not render when no tasks selected', () => {
    const { container } = render(
      <BulkActions
        selectedCount={0}
        onDelete={mockOnDelete}
        onUpdatePriority={mockOnUpdatePriority}
        onUpdateStatus={mockOnUpdateStatus}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('should render when tasks are selected', () => {
    render(
      <BulkActions
        selectedCount={2}
        onDelete={mockOnDelete}
        onUpdatePriority={mockOnUpdatePriority}
        onUpdateStatus={mockOnUpdateStatus}
      />
    );

    expect(screen.getByText('2 tasks selected')).toBeInTheDocument();
  });

  it('should show singular task when one is selected', () => {
    render(
      <BulkActions
        selectedCount={1}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('1 task selected')).toBeInTheDocument();
  });

  it('should render priority dropdown', () => {
    render(
      <BulkActions
        selectedCount={2}
        onUpdatePriority={mockOnUpdatePriority}
      />
    );

    expect(screen.getByDisplayValue('Change Priority...')).toBeInTheDocument();
  });

  it('should render status dropdown', () => {
    render(
      <BulkActions
        selectedCount={2}
        onUpdateStatus={mockOnUpdateStatus}
      />
    );

    expect(screen.getByDisplayValue('Change Status...')).toBeInTheDocument();
  });

  it('should render delete button', () => {
    render(
      <BulkActions
        selectedCount={2}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('🗑️ Delete')).toBeInTheDocument();
  });

  it('should render cancel button', () => {
    render(
      <BulkActions
        selectedCount={2}
      />
    );

    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('should have aria-label for accessibility', () => {
    render(
      <BulkActions
        selectedCount={2}
        onDelete={mockOnDelete}
        onUpdatePriority={mockOnUpdatePriority}
        onUpdateStatus={mockOnUpdateStatus}
      />
    );

    expect(screen.getByLabelText('Update priority')).toBeInTheDocument();
    expect(screen.getByLabelText('Update status')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete selected tasks')).toBeInTheDocument();
  });

  it('should have aria-label region', () => {
    render(
      <BulkActions
        selectedCount={2}
      />
    );

    expect(screen.getByLabelText('Bulk actions')).toBeInTheDocument();
  });

  it('should disable buttons when loading', () => {
    render(
      <BulkActions
        selectedCount={2}
        isLoading={true}
        onDelete={mockOnDelete}
        onUpdatePriority={mockOnUpdatePriority}
        onUpdateStatus={mockOnUpdateStatus}
      />
    );

    const deleteButton = screen.getByText('🗑️ Delete');
    const cancelButton = screen.getByText('Cancel');
    expect(deleteButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();
  });
});
