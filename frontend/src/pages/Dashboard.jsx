import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderOpen,
  CheckSquare,
  PlayCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { dashboardAPI } from '../api/dashboard';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/common/Spinner';
import Badge from '../components/common/Badge';
import {
  getProjectStatusMeta,
  getTaskStatusMeta,
  getPriorityMeta,
  formatDate,
} from '../utils/helpers';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between mb-3">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} />
      </div>
    </div>
    <p className="text-3xl font-bold text-slate-900">{value ?? '—'}</p>
    {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then((r) => setData(r.data.data))
      .catch(() => toast.error('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="xl" />
      </div>
    );
  }

  const { stats, recentProjects, recentTasks } = data || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="page-title">
          Good {getGreeting()}, {user?.fullName?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 mt-1">Here's what's happening with your projects today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Projects"
          value={stats?.totalProjects}
          icon={FolderOpen}
          color="bg-primary-50 text-primary-600"
          sub={`${stats?.completedProjects} completed`}
        />
        <StatCard
          label="In Progress"
          value={stats?.projectsInProgress}
          icon={PlayCircle}
          color="bg-blue-50 text-blue-600"
          sub="active projects"
        />
        <StatCard
          label="Total Tasks"
          value={stats?.totalTasks}
          icon={CheckSquare}
          color="bg-violet-50 text-violet-600"
          sub={`${stats?.completedTasks} done`}
        />
        <StatCard
          label="Pending Tasks"
          value={stats?.pendingTasks}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
          sub={`${stats?.inProgressTasks} in progress`}
        />
      </div>

      {/* Progress overview */}
      {stats?.totalTasks > 0 && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Overall Task Completion</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>{stats.completedTasks} completed</span>
                <span>{Math.round((stats.completedTasks / stats.totalTasks) * 100)}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-700"
                  style={{ width: `${Math.round((stats.completedTasks / stats.totalTasks) * 100)}%` }}
                />
              </div>
            </div>
            <div className="flex gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                Completed ({stats.completedTasks})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                In Progress ({stats.inProgressTasks})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Pending ({stats.pendingTasks})
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="section-title">Recent Projects</h2>
            <Link
              to="/projects"
              className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentProjects?.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-slate-400">No projects yet.</p>
              <Link to="/projects" className="btn-primary btn-sm mt-3 inline-flex">
                Create project
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentProjects?.map((project) => {
                const sm = getProjectStatusMeta(project.status);
                return (
                  <li key={project.id}>
                    <Link
                      to={`/projects/${project.id}`}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-800 truncate">{project.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{project.taskCount} tasks</p>
                      </div>
                      <Badge className={`ml-3 ${sm.className}`} dot={sm.dot}>
                        {sm.label}
                      </Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="section-title">Recent Tasks</h2>
            <Link
              to="/tasks"
              className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentTasks?.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-slate-400">No tasks yet.</p>
              <Link to="/tasks" className="btn-primary btn-sm mt-3 inline-flex">
                Create task
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentTasks?.map((task) => {
                const sm = getTaskStatusMeta(task.status);
                const pm = getPriorityMeta(task.priority);
                const isOverdue =
                  task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';
                return (
                  <li key={task.id} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${task.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {task.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-400">{task.project?.name}</span>
                        {task.dueDate && (
                          <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
                            · {isOverdue ? 'Overdue' : formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-shrink-0">
                      <Badge className={pm.className}>{pm.label}</Badge>
                      <Badge className={sm.className} dot={sm.dot}>{sm.label}</Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
};

export default Dashboard;
