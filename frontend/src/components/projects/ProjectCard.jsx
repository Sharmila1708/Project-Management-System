import { MoreVertical, Calendar, CheckSquare, Pencil, Trash2, Eye } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge from '../common/Badge';
import { getProjectStatusMeta, formatDate, truncate } from '../../utils/helpers';

const ProjectCard = ({ project, onEdit, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const statusMeta = getProjectStatusMeta(project.status);
  const progress =
    project.taskCount > 0 ? Math.round((project.completedTaskCount / project.taskCount) * 100) : 0;

  return (
    <div className="card p-5 hover:shadow-md transition-shadow duration-200 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <Badge className={statusMeta.className} dot={statusMeta.dot}>
          {statusMeta.label}
        </Badge>

        {/* Actions menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all"
            aria-label="Project actions"
          >
            <MoreVertical size={16} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-20">
                <button
                  onClick={() => { setMenuOpen(false); navigate(`/projects/${project.id}`); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <Eye size={14} /> View Details
                </button>
                <button
                  onClick={() => { setMenuOpen(false); onEdit(project); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  onClick={() => { setMenuOpen(false); onDelete(project); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Title & description */}
      <button
        className="text-left w-full mb-3"
        onClick={() => navigate(`/projects/${project.id}`)}
      >
        <h3 className="font-semibold text-slate-900 hover:text-primary-700 transition-colors mb-1">
          {project.name}
        </h3>
        {project.description && (
          <p className="text-sm text-slate-500 leading-relaxed">{truncate(project.description)}</p>
        )}
      </button>

      {/* Progress bar */}
      {project.taskCount > 0 && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500">Progress</span>
            <span className="text-xs font-medium text-slate-700">{progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1">
          <CheckSquare size={13} />
          <span>
            {project.completedTaskCount}/{project.taskCount} tasks
          </span>
        </div>
        {project.endDate && (
          <div className="flex items-center gap-1">
            <Calendar size={13} />
            <span>{formatDate(project.endDate)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
