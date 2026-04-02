import { TaskStatus, TaskPriority } from '@/types';

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-task/20 text-amber-task border border-amber-task/30',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-accent/20 text-accent-light border border-accent/30',
  },
  completed: {
    label: 'Completed',
    className: 'bg-jade/20 text-jade border border-jade/30',
  },
};

const priorityConfig: Record<TaskPriority, { label: string; className: string; dot: string }> = {
  low: {
    label: 'Low',
    className: 'text-[#6060a0]',
    dot: 'bg-[#4a4a68]',
  },
  medium: {
    label: 'Medium',
    className: 'text-amber-task',
    dot: 'bg-amber-task',
  },
  high: {
    label: 'High',
    className: 'text-rose-task',
    dot: 'bg-rose-task',
  },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const cfg = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const cfg = priorityConfig[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
