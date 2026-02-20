import { TaskPriority } from '@/types';
import { getPriorityColor } from '@/utils/styling';

interface PriorityBadgeProps {
  priority: TaskPriority;
}

export const PriorityBadge = ({ priority }: PriorityBadgeProps) => {
  const colorClass = getPriorityColor(priority);
  
  return (
    <span className={`inline-block px-2 py-1 text-xs font-semibold rounded border ${colorClass}`}>
      {priority}
    </span>
  );
};
