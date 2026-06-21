import { useEffect, useState, useCallback } from 'react';
import { Plus, MoreVertical, Calendar, AlertCircle, Pencil, Trash2, MessageSquare, Eye } from 'lucide-react';
import { projectsAPI } from '../../api/projects';
import { tasksAPI } from '../../api/tasks';
import TaskForm from '../../components/tasks/TaskForm';
import TaskDetailModal from '../../components/common/TaskDetailModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import { getPriorityMeta, formatDate, extractErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

const COLUMNS = [
  { id: 'PENDING', label: 'Pending', color: 'bg-amber-500', light: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'bg-blue-500', light: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800' },
  { id: 'COMPLETED', label: 'Completed', color: 'bg-green-500', light: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800' },
];

const KanbanCard = ({ task, onEdit, onDelete, onView, onDragStart }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const pm = getPriorityMeta(task.priority);
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      className="card p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-all duration-150 group select-none"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug flex-1">
          {task.name}
        </p>
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-all"
          >
            <MoreVertical size={13} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-20">
                <button onClick={() => { setMenuOpen(false); onView(task); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
                  <Eye size={11} /> View & Comment
                </button>
                <button onClick={() => { setMenuOpen(false); onEdit(task); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
                  <Pencil size={11} /> Edit
                </button>
                <button onClick={() => { setMenuOpen(false); onDelete(task); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <Trash2 size={11} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between mt-2">
        <Badge className={pm.className}>{pm.icon} {pm.label}</Badge>
        {task.dueDate && (
          <span className={`text-[10px] flex items-center gap-1 ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
            {isOverdue && <AlertCircle size={10} />}
            <Calendar size={10} /> {formatDate(task.dueDate, 'MMM d')}
          </span>
        )}
      </div>
    </div>
  );
};

const KanbanBoard = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [dragOverCol, setDragOverCol] = useState(null);

  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [taskFormLoading, setTaskFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    projectsAPI.getAll({ limit: 100 })
      .then((r) => {
        const ps = r.data.data.projects;
        setProjects(ps);
        if (ps.length > 0) setSelectedProject(ps[0].id);
      })
      .catch(() => toast.error('Failed to load projects.'))
      .finally(() => setProjectsLoading(false));
  }, []);

  const fetchTasks = useCallback(async () => {
    if (!selectedProject) return;
    setLoading(true);
    try {
      const res = await tasksAPI.getAll({ projectId: selectedProject, limit: 100 });
      setTasks(res.data.data.tasks);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectedProject]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  // Drag & Drop handlers
  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCol(colId);
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));

    try {
      await tasksAPI.update(taskId, { status: newStatus });
      if (newStatus === 'COMPLETED') toast.success('Task completed! 🎉');
    } catch (err) {
      toast.error(extractErrorMessage(err));
      fetchTasks(); // Revert on error
    }
  };

  const handleCreateTask = async (data) => {
    setTaskFormLoading(true);
    try {
      await tasksAPI.create({ ...data, projectId: selectedProject });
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

  if (projectsLoading) return <div className="flex justify-center py-20"><Spinner size="xl" /></div>;

  return (
    <div className="flex flex-col h-full space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Kanban Board</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Drag and drop tasks to update their status</p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="input-field w-auto min-w-[180px]"
          >
            {projects.length === 0
              ? <option>No projects yet</option>
              : projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)
            }
          </select>
          {selectedProject && (
            <button onClick={() => setTaskFormOpen(true)} className="btn-primary">
              <Plus size={16} /> Add Task
            </button>
          )}
        </div>
      </div>

      {/* Board */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-0">
          {COLUMNS.map((col) => {
            const colTasks = tasksByStatus(col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`flex flex-col rounded-2xl border-2 transition-all duration-150 ${dragOverCol === col.id ? 'drag-over' : `${col.light} ${col.border}`}`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{col.label}</span>
                  </div>
                  <span className="text-xs font-medium bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-600">
                    {colTasks.length}
                  </span>
                </div>

                {/* Tasks */}
                <div className="flex-1 kanban-col px-3 pb-3 space-y-2 min-h-[200px]">
                  {colTasks.length === 0 && (
                    <div className="flex items-center justify-center h-24 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                      <p className="text-xs text-slate-400">Drop tasks here</p>
                    </div>
                  )}
                  {colTasks.map((task) => (
                    <KanbanCard
                      key={task.id}
                      task={task}
                      onEdit={(t) => setEditingTask(t)}
                      onDelete={(t) => setDeleteTarget(t)}
                      onView={(t) => setViewingTask(t)}
                      onDragStart={handleDragStart}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <TaskForm isOpen={taskFormOpen} onClose={() => setTaskFormOpen(false)} onSubmit={handleCreateTask} loading={taskFormLoading} defaultProjectId={selectedProject} />
      <TaskForm isOpen={!!editingTask} onClose={() => setEditingTask(null)} onSubmit={handleUpdateTask} initialData={editingTask} loading={taskFormLoading} defaultProjectId={selectedProject} />
      <TaskDetailModal task={viewingTask} isOpen={!!viewingTask} onClose={() => setViewingTask(null)} onEdit={(t) => { setViewingTask(null); setEditingTask(t); }} />
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDeleteTask} title="Delete Task" message={`Delete "${deleteTarget?.name}"? This cannot be undone.`} loading={deleteLoading} />
    </div>
  );
};

export default KanbanBoard;
