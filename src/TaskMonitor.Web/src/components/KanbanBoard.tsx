import { useState } from 'react';
import type { Task } from '@/types';
import { TaskStatus } from '@/types';
import { TaskCard } from './TaskCard';
import { getStatusLabel } from '@/utils/styling';
import {
  DndContext,
  closestCorners,
  DragOverlay,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onTaskMove?: (taskId: string, newStatus: TaskStatus) => void;
  selectedTaskIds?: Set<string>;
  onTaskSelect?: (taskId: string, selected: boolean) => void;
}

const TaskColumn = ({
  status,
  tasks,
  onTaskClick,
  selectedTaskIds,
  onTaskSelect,
}: {
  status: TaskStatus;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  selectedTaskIds?: Set<string>;
  onTaskSelect?: (taskId: string, selected: boolean) => void;
}) => {
  const { setNodeRef } = useSortable({
    id: `column-${status}`,
  });

  const taskIds = tasks.map((t) => t.id);

  return (
    <div
      ref={setNodeRef}
      className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 min-h-96 flex-1"
    >
      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm uppercase">
        {getStatusLabel(status)} ({tasks.length})
      </h3>

      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              onTaskClick={onTaskClick}
              isSelected={selectedTaskIds?.has(task.id) || false}
              onTaskSelect={onTaskSelect}
            />
          ))}
        </div>
      </SortableContext>

      {tasks.length === 0 && (
        <div className="text-center text-gray-500 dark:text-gray-400 text-sm py-8">
          No tasks
        </div>
      )}
    </div>
  );
};

const DraggableTaskCard = ({
  task,
  onTaskClick,
  isSelected,
  onTaskSelect,
}: {
  task: Task;
  onTaskClick: (task: Task) => void;
  isSelected: boolean;
  onTaskSelect?: (taskId: string, selected: boolean) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard
        task={task}
        onClick={onTaskClick}
        isSelected={isSelected}
        onSelect={onTaskSelect}
      />
    </div>
  );
};

export const KanbanBoard = ({
  tasks,
  onTaskClick,
  onTaskMove,
  selectedTaskIds,
  onTaskSelect,
}: KanbanBoardProps) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const groupedTasks = {
    [TaskStatus.Todo]: tasks.filter((t) => t.status === TaskStatus.Todo),
    [TaskStatus.InProgress]: tasks.filter((t) => t.status === TaskStatus.InProgress),
    [TaskStatus.Done]: tasks.filter((t) => t.status === TaskStatus.Done),
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Get the status from the over element
    let newStatus: TaskStatus | null = null;

    if (overId.toString().startsWith('column-')) {
      newStatus = overId.toString().replace('column-', '') as TaskStatus;
    } else {
      // Find which column the task is being dropped into
      const task = tasks.find((t) => t.id === overId);
      if (task) {
        newStatus = task.status;
      }
    }

    if (newStatus && activeId !== overId) {
      onTaskMove?.(activeId, newStatus);
    }
  };

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
      onDragStart={(event) => setActiveId(event.active.id as string)}
    >
      <div className="flex gap-4 h-full">
        {Object.entries(groupedTasks).map(([status, columnTasks]) => (
          <TaskColumn
            key={status}
            status={status as TaskStatus}
            tasks={columnTasks}
            onTaskClick={onTaskClick}
            selectedTaskIds={selectedTaskIds}
            onTaskSelect={onTaskSelect}
          />
        ))}
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="opacity-50">
            <TaskCard task={tasks.find((t) => t.id === activeId)!} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
