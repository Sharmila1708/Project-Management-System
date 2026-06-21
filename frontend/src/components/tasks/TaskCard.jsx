import { MoreVertical, Calendar, CheckCircle2, Pencil, Trash2, Circle } from 'lucide-react';
import { useState } from 'react';
import Badge from '../common/Badge';
import { getTaskStatusMeta, getPriorityMeta, formatDate, truncate } from '../../utils/helpers';

const TaskCard = ({ task, onEdit, onDelete, onToggleComplete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const statusMeta = getTaskStatusMeta(task.status);
  const priorityMeta = getPriorityMeta(task.priority);
  const isCompleted = task.status === 'COMPLETED';
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;

  return (
    <div className={`card p-4 hover:shadow-md transition-shadow duration-200 group ${isCompleted ? 'opacity-70' : ''}`}>
      <div className="flex items-start gap-3">
        {/* Complete toggle */}
        <button
          onClick={() => onToggleComplete(task)}
          className="mt-0.5 text-slate-400 hover:text-primary-600 transition-colors flex-shrink-0"
          aria-label={isCompleted ? 'Mark as pending' : 'Mark as complete'}
        >
          {isCompleted ? (
            <CheckCircle2 size={18} className="text-green-500" />
          ) : (
            <Circle size={18} />
          )}
        </button>

        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className={`text-sm font-semibold text-slate-900 leading-snug ${isCompleted ? 'line-through text-slate-500' : ''}`}>
              {task.name}
            </h3>

            {/* Kebab menu */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all"
              >
                <MoreVertical size={14} />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-20">
                    <button
                      onClick={() => { setMenuOpen(false); onEdit(task); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); onDelete(task); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {task.description && (
            <p className="text-xs text-slate-500 mb-2 leading-relaxed">{truncate(task.description, 100)}</p>
          )}

          {/* Project name */}
          {task.project && (
            <p className="text-xs text-slate-400 mb-2">
              📁 {task.project.name}
            </p>
          )}

          {/* Badges & date */}
          <div className="flex items-center flex-wrap gap-1.5">
            <Badge className={statusMeta.className} dot={statusMeta.dot}>
              {statusMeta.label}
            </Badge>
            <Badge className={priorityMeta.className}>
              {priorityMeta.icon} {priorityMeta.label}
            </Badge>
            {task.dueDate && (
              <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-600 font-medium' : 'text-slate-400'}`}>
                <Calendar size={11} />
                {isOverdue ? 'Overdue · ' : ''}{formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
