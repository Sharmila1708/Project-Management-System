import { format, isValid, parseISO } from 'date-fns';

export const formatDate = (dateStr, fmt = 'MMM d, yyyy') => {
  if (!dateStr) return '—';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  return isValid(date) ? format(date, fmt) : '—';
};

export const getProjectStatusMeta = (status) => {
  const map = {
    NOT_STARTED: { label: 'Not Started', className: 'bg-slate-100 text-slate-700', dot: 'bg-slate-400' },
    IN_PROGRESS: { label: 'In Progress', className: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
    COMPLETED: { label: 'Completed', className: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  };
  return map[status] || map['NOT_STARTED'];
};

export const getTaskStatusMeta = (status) => {
  const map = {
    PENDING: { label: 'Pending', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    IN_PROGRESS: { label: 'In Progress', className: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
    COMPLETED: { label: 'Completed', className: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  };
  return map[status] || map['PENDING'];
};

export const getPriorityMeta = (priority) => {
  const map = {
    LOW: { label: 'Low', className: 'bg-slate-100 text-slate-600', icon: '↓' },
    MEDIUM: { label: 'Medium', className: 'bg-amber-50 text-amber-700', icon: '→' },
    HIGH: { label: 'High', className: 'bg-red-50 text-red-700', icon: '↑' },
  };
  return map[priority] || map['MEDIUM'];
};

export const extractErrorMessage = (error) => {
  if (error?.response?.data?.errors?.length > 0) {
    return error.response.data.errors.map((e) => e.message).join(', ');
  }
  return error?.response?.data?.message || error?.message || 'Something went wrong.';
};

export const truncate = (str, max = 80) => {
  if (!str) return '';
  return str.length <= max ? str : str.slice(0, max) + '…';
};

export const toDateInputValue = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  return isValid(date) ? format(date, 'yyyy-MM-dd') : '';
};
