import Modal from './Modal';
import Badge from './Badge';
import TaskComments from './TaskComments';
import { getTaskStatusMeta, getPriorityMeta, formatDate } from '../../utils/helpers';
import { Calendar, Folder, Pencil } from 'lucide-react';

const TaskDetailModal = ({ task, isOpen, onClose, onEdit }) => {
  if (!task) return null;
  const statusMeta = getTaskStatusMeta(task.status);
  const priorityMeta = getPriorityMeta(task.priority);
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details" size="md">
      <div className="space-y-4">
        {/* Title & badges */}
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 mb-2">{task.name}</h2>
          <div className="flex flex-wrap gap-2">
            <Badge className={statusMeta.className} dot={statusMeta.dot}>{statusMeta.label}</Badge>
            <Badge className={priorityMeta.className}>{priorityMeta.icon} {priorityMeta.label} Priority</Badge>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Description</p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{task.description}</p>
          </div>
        )}

        {/* Meta */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          {task.project && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Folder size={14} className="text-slate-400" />
              <span className="truncate">{task.project.name}</span>
            </div>
          )}
          {task.dueDate && (
            <div className={`flex items-center gap-2 ${isOverdue ? 'text-red-600' : 'text-slate-600 dark:text-slate-400'}`}>
              <Calendar size={14} />
              <span>{isOverdue ? 'Overdue · ' : ''}{formatDate(task.dueDate)}</span>
            </div>
          )}
          <div className="text-slate-400 dark:text-slate-500 text-xs col-span-2">
            Created {formatDate(task.createdAt, 'MMM d, yyyy h:mm a')}
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={() => { onClose(); onEdit(task); }} className="btn-secondary btn-sm">
            <Pencil size={13} /> Edit Task
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-700" />

        {/* Comments */}
        <TaskComments taskId={task.id} />
      </div>
    </Modal>
  );
};

export default TaskDetailModal;
