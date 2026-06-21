import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Spinner from '../common/Spinner';
import { toDateInputValue } from '../../utils/helpers';
import { projectsAPI } from '../../api/projects';

const schema = yup.object({
  name: yup.string().trim().required('Task name is required').max(200),
  description: yup.string().trim().max(2000).nullable(),
  priority: yup.string().oneOf(['LOW', 'MEDIUM', 'HIGH']).required(),
  status: yup.string().oneOf(['PENDING', 'IN_PROGRESS', 'COMPLETED']).required(),
  dueDate: yup.string().nullable(),
  projectId: yup.string().required('Please select a project'),
});

const TaskForm = ({ isOpen, onClose, onSubmit, initialData, loading, defaultProjectId }) => {
  const isEdit = !!initialData;
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      priority: 'MEDIUM',
      status: 'PENDING',
      dueDate: '',
      projectId: defaultProjectId || '',
    },
  });

  // Fetch projects for selector
  useEffect(() => {
    if (isOpen) {
      setProjectsLoading(true);
      projectsAPI
        .getAll({ limit: 100 })
        .then((r) => setProjects(r.data.data.projects))
        .catch(() => {})
        .finally(() => setProjectsLoading(false));
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          name: initialData.name || '',
          description: initialData.description || '',
          priority: initialData.priority || 'MEDIUM',
          status: initialData.status || 'PENDING',
          dueDate: toDateInputValue(initialData.dueDate),
          projectId: initialData.projectId || defaultProjectId || '',
        });
      } else {
        reset({
          name: '',
          description: '',
          priority: 'MEDIUM',
          status: 'PENDING',
          dueDate: '',
          projectId: defaultProjectId || '',
        });
      }
    }
  }, [isOpen, initialData, reset, defaultProjectId]);

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      dueDate: data.dueDate || null,
      description: data.description || null,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Task' : 'New Task'}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {/* Task Name */}
        <div>
          <label className="label">
            Task Name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('name')}
            className={`input-field ${errors.name ? 'input-error' : ''}`}
            placeholder="e.g. Design homepage mockup"
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <textarea
            {...register('description')}
            className="input-field resize-none"
            rows={2}
            placeholder="Task details..."
          />
        </div>

        {/* Project */}
        {!defaultProjectId && (
          <div>
            <label className="label">
              Project <span className="text-red-500">*</span>
            </label>
            <select
              {...register('projectId')}
              className={`input-field ${errors.projectId ? 'input-error' : ''}`}
              disabled={projectsLoading}
            >
              <option value="">
                {projectsLoading ? 'Loading projects...' : 'Select a project'}
              </option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {errors.projectId && (
              <p className="mt-1 text-xs text-red-500">{errors.projectId.message}</p>
            )}
          </div>
        )}

        {/* Priority & Status */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Priority</label>
            <select {...register('priority')} className="input-field">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select {...register('status')} className="input-field">
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="label">Due Date</label>
          <input
            type="date"
            {...register('dueDate')}
            className={`input-field ${errors.dueDate ? 'input-error' : ''}`}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1" disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading && <Spinner size="sm" className="border-white border-t-transparent" />}
            {isEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskForm;
