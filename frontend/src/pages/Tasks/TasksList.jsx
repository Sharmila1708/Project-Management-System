import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, CheckSquare, X } from 'lucide-react';
import { tasksAPI } from '../../api/tasks';
import TaskCard from '../../components/tasks/TaskCard';
import TaskForm from '../../components/tasks/TaskForm';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';
import { extractErrorMessage } from '../../utils/helpers';
import { useDebounce } from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

const TasksList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  // Modals
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [taskFormLoading, setTaskFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const res = await tasksAPI.getAll(params);
      setTasks(res.data.data.tasks);
      setTotal(res.data.data.pagination.total);
      setTotalPages(res.data.data.pagination.totalPages);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, priorityFilter]);

  useEffect(() => { setPage(1); }, [debouncedSearch, statusFilter, priorityFilter]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleCreateTask = async (data) => {
    setTaskFormLoading(true);
    try {
      await tasksAPI.create(data);
      toast.success('Task created!');
      setTaskFormOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setTaskFormLoading(false);
    }
  };

  const handleUpdateTask = async (data) => {
    setTaskFormLoading(true);
    try {
      await tasksAPI.update(editingTask.id, data);
      toast.success('Task updated!');
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setTaskFormLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    setDeleteLoading(true);
    try {
      await tasksAPI.delete(deleteTarget.id);
      toast.success('Task deleted.');
      setDeleteTarget(null);
      fetchTasks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleComplete = async (task) => {
    const newStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await tasksAPI.update(task.id, { status: newStatus });
      toast.success(newStatus === 'COMPLETED' ? 'Task completed!' : 'Task reopened.');
      fetchTasks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const clearFilters = () => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); };
  const hasFilters = search || statusFilter || priorityFilter;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {total} task{total !== 1 ? 's' : ''} across all projects
          </p>
        </div>
        <button onClick={() => setTaskFormOpen(true)} className="btn-primary">
          <Plus size={18} /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[180px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className="input-field pl-9 pr-9"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto min-w-[140px]"
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="input-field w-auto min-w-[140px]"
        >
          {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {hasFilters && (
          <button onClick={clearFilters} className="btn-ghost text-sm">
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
          description={hasFilters ? 'Try adjusting your filters.' : 'Create your first task to track your work.'}
          action={!hasFilters && (
            <button onClick={() => setTaskFormOpen(true)} className="btn-primary">
              <Plus size={16} /> Create task
            </button>
          )}
        />
      ) : (
        <>
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={(t) => setEditingTask(t)}
                onDelete={(t) => setDeleteTarget(t)}
                onToggleComplete={handleToggleComplete}
              />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm">
                Previous
              </button>
              <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary btn-sm">
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <TaskForm
        isOpen={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
        onSubmit={handleCreateTask}
        loading={taskFormLoading}
      />
      <TaskForm
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSubmit={handleUpdateTask}
        initialData={editingTask}
        loading={taskFormLoading}
      />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        loading={deleteLoading}
      />
    </div>
  );
};

export default TasksList;
