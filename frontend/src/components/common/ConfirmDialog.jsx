import Modal from './Modal';
import Spinner from './Spinner';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Delete', loading = false }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p className="text-sm text-slate-600 mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <button onClick={onClose} className="btn-secondary" disabled={loading}>
        Cancel
      </button>
      <button
        onClick={onConfirm}
        className="btn-danger flex items-center gap-2"
        disabled={loading}
      >
        {loading && <Spinner size="sm" className="border-white border-t-transparent" />}
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
