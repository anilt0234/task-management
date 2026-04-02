'use client';

import { Task } from '@/types';
import { StatusBadge, PriorityBadge } from '@/components/ui/Badges';
import { Edit2, Trash2, CheckCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onToggle: (id: number) => void;
}

export default function TaskCard({ task, onEdit, onDelete, onToggle }: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <div
      className={`glass rounded-xl p-5 flex flex-col gap-3 group transition-all duration-200 hover:border-accent/25 hover:-translate-y-0.5 animate-fade-up ${
        isCompleted ? 'opacity-60' : ''
      }`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <h3
          className={`font-display font-semibold text-sm leading-snug flex-1 ${
            isCompleted ? 'line-through text-[#9090b8]' : 'text-[#1a1a2e]'
          }`}
        >
          {task.title}
        </h3>

        {/* Actions — visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onToggle(task.id)}
            title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
              isCompleted
                ? 'bg-jade/20 text-jade hover:bg-jade/30'
                : 'bg-[#ebebf8] text-[#9090b8] hover:bg-jade/20 hover:text-jade'
            }`}
          >
            <CheckCircle size={14} />
          </button>
          <button
            onClick={() => onEdit(task)}
            title="Edit task"
            className="w-7 h-7 rounded-lg bg-[#ebebf8] text-[#9090b8] hover:bg-accent/20 hover:text-accent flex items-center justify-center transition-all"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            title="Delete task"
            className="w-7 h-7 rounded-lg bg-[#ebebf8] text-[#9090b8] hover:bg-rose-task/20 hover:text-rose-task flex items-center justify-center transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-[#7070a0] leading-relaxed line-clamp-2">{task.description}</p>
      )}

      {/* Footer row */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/5">
        <div className="flex items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        {task.dueDate && (
          <div
            className={`flex items-center gap-1 text-xs ${
              isOverdue ? 'text-rose-task' : 'text-[#9090b8]'
            }`}
          >
            <Calendar size={11} />
            <span>{format(new Date(task.dueDate), 'MMM d')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
