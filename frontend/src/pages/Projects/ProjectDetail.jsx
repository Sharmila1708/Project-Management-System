import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Plus, Pencil, Trash2, Calendar, Search, X,
  FolderOpen, CheckSquare,
} from 'lucide-react';
import { projectsAPI } from '../../api/projects';
import { tasksAPI } from '../../api/tasks';
import TaskCard from '../../components/tasks/TaskCard';
import TaskForm from '../../components/tasks/TaskForm';
import ProjectForm from '../../components/projects/ProjectForm';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import { getProjectStatusMeta, formatDate, extractErrorMessage } from '../../utils/helpers';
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

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projectLoading, setProjectLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [taskTotal, setTaskTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  // Modals
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTask, setDeleteTask] = useState(null);

  const [projectFormLoading, setProjectFormLoading] = useState(false);
  const [deleteProjectLoading, setDeleteProjectLoading] = useState(false);
  const [taskFormLoading, setTaskFormLoading] = useState(false);
  const [deleteTaskLoading, setDeleteTaskLoading] = useState(false);

  // Fetch project details
  useEffect(() => {
    setProjectLoading(true);
    projectsAPI
      .getById(id)
      .then((r) => setProject(r.data.data.project))
      .catch(() => toast.error('Project not found.'))
      .finally(() => setProjectLoading(false));
  }, [id]);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    setTasksLoading(true);
    try {
      const params = { projectId: id, page, limit: 15 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const res = await tasksAPI.getAll(params);
      setTasks(res.data.data.tasks);
      setTaskTotal(res.data.data.pagination.total);
      setTotalPages(res.data.data.pagination.totalPages);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setTasksLoading(false);
    }
  }, [id, page, debouncedSearch, statusFilter, priorityFilter]);

  useEffect(() => { setPage(1); }, [debouncedSearch, statusFilter, priorityFilter]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Project actions
  const handleUpdateProject = async (data) => {
    setProjectFormLoading(true);
    try {
      const res = await projectsAPI.update(id, data);
      setProject(res.data.data.project);
      toast.success('Project updated!');
      setEditProjectOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setProjectFormLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    setDeleteProjectLoading(true);
    try {
      await projectsAPI.delete(id);
      toast.success('Project deleted.');
      navigate('/projects');
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setDeleteProjectLoading(false);
    }
  };

  // Task actions
  const handleCreateTask = async (data) => {
    setTaskFormLoading(true);
    try {
      await tasksAPI.create({ ...data, projectId: id });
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
    setDeleteTaskLoading(true);
    try {
      await tasksAPI.delete(deleteTask.id);
      toast.success('Task deleted.');
      setDeleteTask(null);
      fetchTasks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteTaskLoading(false);
    }
  };

  const handleToggleComplete = async (task) => {
    const newStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await tasksAPI.update(task.id, { status: newStatus });
      fetchTasks();
      toast.success(newStatus === 'COMPLETED' ? 'Task marked complete!' : 'Task reopened.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const clearFilters = () => {
    setSearch(''); setStatusFilter(''); setPriorityFilter('');
  };
  const hasFilters = search || statusFilter || priorityFilter;

  if (projectLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500 mb-4">Project not found.</p>
        <Link to="/projects" className="btn-primary">Back to Projects</Link>
      </div>
    );
  }

  const statusMeta = getProjectStatusMeta(project.status);

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft size={15} /> Back to Projects
      </Link>

      {/* Project header card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <Badge className={statusMeta.className} dot={statusMeta.dot}>
                {statusMeta.label}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">{project.name}</h1>
            {project.description && (
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">{project.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-500">
              {project.startDate && (
                <span className="flex items-center gap-1">
                  <Calendar size={12} /> Start: {formatDate(project.startDate)}
                </span>
              )}
              {project.endDate && (
                <span className="flex items-center gap-1">
                  <Calendar size={12} /> End: {formatDate(project.endDate)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <CheckSquare size={12} /> {taskTotal} task{taskTotal !== 1 ? 's' : ''}
              </span>
              <span>Created {formatDate(project.createdAt)}</span>
            </div>
          </div>

          {/* Project actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setEditProjectOpen(true)}
              className="btn-secondary btn-sm"
            >
              <Pencil size={13} /> Edit
            </button>
            <button
              onClick={() => setDeleteProjectOpen(true)}
              className="btn-danger btn-sm"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      </div>

      {/* Tasks section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="section-title">Tasks</h2>
            <p className="text-xs text-slate-400 mt-0.5">{taskTotal} task{taskTotal !== 1 ? 's' : ''} in this project</p>
          </div>
          <button onClick={() => setTaskFormOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Task
          </button>
        </div>

        {/* Task filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks…"
              className="input-field pl-8 pr-8 text-sm py-1.5"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                <X size={13} />
              </button>
            )}
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto text-sm py-1.5"
          >
            {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="input-field w-auto text-sm py-1.5"
          >
            {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost btn-sm text-xs">
              <X size={13} /> Clear
            </button>
          )}
        </div>

        {/* Task list */}
        {tasksLoading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title={hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
            description={hasFilters ? 'Try adjusting your filters.' : 'Add your first task to get started.'}
            action={!hasFilters && (
              <button onClick={() => setTaskFormOpen(true)} className="btn-primary">
                <Plus size={16} /> Add task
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
                  onDelete={(t) => setDeleteTask(t)}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm">Previous</button>
                <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary btn-sm">Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <ProjectForm
        isOpen={editProjectOpen}
        onClose={() => setEditProjectOpen(false)}
        onSubmit={handleUpdateProject}
        initialData={project}
        loading={projectFormLoading}
      />
      <ConfirmDialog
        isOpen={deleteProjectOpen}
        onClose={() => setDeleteProjectOpen(false)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Delete "${project.name}"? All tasks will be permanently deleted. This cannot be undone.`}
        loading={deleteProjectLoading}
      />
      <TaskForm
        isOpen={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
        onSubmit={handleCreateTask}
        loading={taskFormLoading}
        defaultProjectId={id}
      />
      <TaskForm
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSubmit={handleUpdateTask}
        initialData={editingTask}
        loading={taskFormLoading}
        defaultProjectId={id}
      />
      <ConfirmDialog
        isOpen={!!deleteTask}
        onClose={() => setDeleteTask(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Delete "${deleteTask?.name}"? This action cannot be undone.`}
        loading={deleteTaskLoading}
      />
    </div>
  );
};

export default ProjectDetail;
