'use client';

import { Trash2, X } from 'lucide-react';

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}

export default function DeleteModal({ open, onClose, onConfirm, loading }: DeleteModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" />

      <div className="relative w-full max-w-sm glass rounded-2xl p-6 animate-scale-in shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-task/15 flex items-center justify-center">
            <Trash2 size={18} className="text-rose-task" />
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#252538] flex items-center justify-center text-[#6060a0] hover:text-white transition-all"
          >
            <X size={15} />
          </button>
        </div>

        <h2 className="font-display text-lg font-bold text-white mb-2">Delete Task</h2>
        <p className="text-sm text-[#6060a0] mb-6">
          This action cannot be undone. The task will be permanently removed.
        </p>

        <div className="flex gap-3">
          <button className="btn-ghost flex-1" onClick={onClose}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-rose-task/80 hover:bg-rose-task text-white border-none rounded-xl py-2.5 px-4 font-semibold text-sm cursor-pointer transition-all disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
