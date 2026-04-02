'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { tasksApi } from '@/lib/tasks';
import { Task, TaskFilters, PaginationMeta } from '@/types';
import TaskCard from '@/components/tasks/TaskCard';
import TaskSkeleton from '@/components/tasks/TaskSkeleton';
import TaskFormModal from '@/components/tasks/TaskFormModal';
import DeleteModal from '@/components/tasks/DeleteModal';
import {
  Zap,
  Plus,
  Search,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  CheckCheck,
  Clock,
  Loader,
} from 'lucide-react';

const DEBOUNCE_MS = 400;

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [fetching, setFetching] = useState(true);
  const [filters, setFilters] = useState<TaskFilters>({
    search: '',
    status: '',
    priority: '',
    page: 1,
  });
  const [searchInput, setSearchInput] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stats
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, in_progress: 0 });

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    setFetching(true);
    try {
      const res = await tasksApi.getAll(filters);
      setTasks(res.tasks);
      setPagination(res.pagination);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setFetching(false);
    }
  }, [filters]);

  useEffect(() => {
    if (user) fetchTasks();
  }, [user, fetchTasks]);

  // Fetch stats (total counts without filters)
  const fetchStats = useCallback(async () => {
    try {
      const [all, completed, pending, inProgress] = await Promise.all([
        tasksApi.getAll({ page: 1 }),
        tasksApi.getAll({ status: 'completed', page: 1 }),
        tasksApi.getAll({ status: 'pending', page: 1 }),
        tasksApi.getAll({ status: 'in_progress', page: 1 }),
      ]);
      setStats({
        total: all.pagination.total,
        completed: completed.pagination.total,
        pending: pending.pagination.total,
        in_progress: inProgress.pagination.total,
      });
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    if (user) fetchStats();
  }, [user, fetchStats]);

  // Debounced search
  const handleSearchChange = (val: string) => {
    setSearchInput(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilters((f) => ({ ...f, search: val, page: 1 }));
    }, DEBOUNCE_MS);
  };

  const handleFilterChange = (key: keyof TaskFilters, val: string | number) => {
    setFilters((f) => ({ ...f, [key]: val, page: 1 }));
  };

  // CRUD handlers
  const handleCreate = async (data: {
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate: string | null;
  }) => {
    setFormLoading(true);
    try {
      await tasksApi.create(data);
      toast.success('Task created!');
      setFormOpen(false);
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to create task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (data: {
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate: string | null;
  }) => {
    if (!editingTask) return;
    setFormLoading(true);
    try {
      await tasksApi.update(editingTask.id, data);
      toast.success('Task updated!');
      setEditingTask(null);
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to update task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await tasksApi.delete(deleteId);
      toast.success('Task deleted');
      setDeleteId(null);
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const updated = await tasksApi.toggle(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      fetchStats();
      toast.success(updated.status === 'completed' ? 'Marked complete ✓' : 'Marked incomplete');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size={24} className="text-accent animate-spin" />
      </div>
    );
  }

  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-surface-border bg-white/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-display font-bold text-ink tracking-tight hidden sm:block">
              TaskFlow
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-ink-subtle hidden sm:block">
              Hey, <span className="text-ink-muted font-semibold">{user?.name?.split(' ')[0]}</span>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-rose-task transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-task/10"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Page header */}
        <div className="mb-8 animate-fade-up">
          <h1 className="font-display text-3xl font-bold text-accent mb-1">My Tasks</h1>
          <p className="text-sm text-ink-muted">Track, manage, and conquer your workload.</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: ListTodo, color: 'text-accent', bg: 'bg-accent/10' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-task', bg: 'bg-amber-task/10' },
            { label: 'In Progress', value: stats.in_progress, icon: Loader, color: 'text-accent-light', bg: 'bg-accent/10' },
            { label: 'Completed', value: stats.completed, icon: CheckCheck, color: 'text-jade', bg: 'bg-jade/10' },
          ].map(({ label, value, icon: Icon, color, bg }, i) => (
            <div
              key={label}
              className={`glass rounded-xl p-4 animate-fade-up stagger-${i + 1}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#4a4a68] font-medium">{label}</span>
                <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                  <Icon size={14} className={color} />
                </div>
              </div>
              <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        {stats.total > 0 && (
          <div className="glass rounded-xl p-4 mb-6 animate-fade-up stagger-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#6060a0] font-medium">Overall Progress</span>
              <span className="text-xs font-bold text-jade">{completionPct}%</span>
            </div>
            <div className="h-1.5 bg-[#252538] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-jade to-accent-light rounded-full transition-all duration-700"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Controls row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-up stagger-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-accent" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Search tasks..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Status filter */}
          <select
            className="input-field sm:w-40"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          {/* Priority filter */}
          <select
            className="input-field sm:w-36"
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          {/* New task button */}
          <button
            onClick={() => { setEditingTask(null); setFormOpen(true); }}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            <Plus size={15} />
            New Task
          </button>
        </div>

        {/* Task grid */}
        {fetching ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <TaskSkeleton key={i} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 animate-fade-up">
            <div className="w-16 h-16 rounded-2xl bg-[#1a1a28] flex items-center justify-center">
              <ListTodo size={28} className="text-[#363650]" />
            </div>
            <p className="font-display text-lg text-[#363650] font-semibold">No tasks found</p>
            <p className="text-sm text-[#2a2a3a] text-center max-w-xs">
              {filters.search || filters.status || filters.priority
                ? 'Try adjusting your filters'
                : 'Create your first task to get started'}
            </p>
            {!filters.search && !filters.status && !filters.priority && (
              <button
                onClick={() => { setEditingTask(null); setFormOpen(true); }}
                className="btn-primary mt-2"
              >
                <Plus size={15} className="inline mr-1.5" />
                New Task
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task, i) => (
              <div key={task.id} className={`stagger-${Math.min(i + 1, 5)}`}>
                <TaskCard
                  task={task}
                  onEdit={(t) => { setEditingTask(t); setFormOpen(true); }}
                  onDelete={(id) => setDeleteId(id)}
                  onToggle={handleToggle}
                />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8 animate-fade-up">
            <button
              className="btn-ghost flex items-center gap-1.5 px-3 py-2"
              disabled={!pagination.hasPrev}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            >
              <ChevronLeft size={15} /> Prev
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: pagination.totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setFilters((f) => ({ ...f, page: i + 1 }))}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                    filters.page === i + 1
                      ? 'bg-accent text-white glow-accent'
                      : 'text-[#4a4a68] hover:bg-[#252538] hover:text-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              className="btn-ghost flex items-center gap-1.5 px-3 py-2"
              disabled={!pagination.hasNext}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      <TaskFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingTask(null); }}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        initialData={editingTask}
        loading={formLoading}
      />

      <DeleteModal
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
