import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import Modal from '../common/Modal';
import Spinner from '../common/Spinner';
import { toDateInputValue } from '../../utils/helpers';

const schema = yup.object({
  name: yup.string().trim().required('Project name is required').max(200),
  description: yup.string().trim().max(2000).nullable(),
  status: yup.string().oneOf(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']).required(),
  startDate: yup.string().nullable(),
  endDate: yup
    .string()
    .nullable()
    .test('end-after-start', 'End date must be after start date', function (endDate) {
      const { startDate } = this.parent;
      if (startDate && endDate) return new Date(endDate) >= new Date(startDate);
      return true;
    }),
});

const ProjectForm = ({ isOpen, onClose, onSubmit, initialData, loading }) => {
  const isEdit = !!initialData;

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
      status: 'NOT_STARTED',
      startDate: '',
      endDate: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          name: initialData.name || '',
          description: initialData.description || '',
          status: initialData.status || 'NOT_STARTED',
          startDate: toDateInputValue(initialData.startDate),
          endDate: toDateInputValue(initialData.endDate),
        });
      } else {
        reset({ name: '', description: '', status: 'NOT_STARTED', startDate: '', endDate: '' });
      }
    }
  }, [isOpen, initialData, reset]);

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      description: data.description || null,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Project' : 'New Project'}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {/* Name */}
        <div>
          <label className="label">
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('name')}
            className={`input-field ${errors.name ? 'input-error' : ''}`}
            placeholder="e.g. Website Redesign"
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <textarea
            {...register('description')}
            className={`input-field resize-none ${errors.description ? 'input-error' : ''}`}
            rows={3}
            placeholder="Brief description of the project..."
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="label">Status</label>
          <select {...register('status')} className={`input-field ${errors.status ? 'input-error' : ''}`}>
            <option value="NOT_STARTED">Not Started</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
          {errors.status && <p className="mt-1 text-xs text-red-500">{errors.status.message}</p>}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Start Date</label>
            <input
              type="date"
              {...register('startDate')}
              className={`input-field ${errors.startDate ? 'input-error' : ''}`}
            />
            {errors.startDate && (
              <p className="mt-1 text-xs text-red-500">{errors.startDate.message}</p>
            )}
          </div>
          <div>
            <label className="label">End Date</label>
            <input
              type="date"
              {...register('endDate')}
              className={`input-field ${errors.endDate ? 'input-error' : ''}`}
            />
            {errors.endDate && (
              <p className="mt-1 text-xs text-red-500">{errors.endDate.message}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1" disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading && <Spinner size="sm" className="border-white border-t-transparent" />}
            {isEdit ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectForm;
