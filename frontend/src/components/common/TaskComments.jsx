import { useEffect, useState, useRef } from 'react';
import { Send, Pencil, Trash2, X, Check } from 'lucide-react';
import { commentsAPI } from '../../api/extras';
import { formatDate, extractErrorMessage } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import Spinner from './Spinner';
import toast from 'react-hot-toast';

const TaskComments = ({ taskId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const bottomRef = useRef(null);

  const fetch = async () => {
    try {
      const res = await commentsAPI.getAll(taskId);
      setComments(res.data.data.comments);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [taskId]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [comments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await commentsAPI.create(taskId, { content: content.trim() });
      setContent('');
      fetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (id) => {
    if (!editContent.trim()) return;
    try {
      await commentsAPI.update(id, { content: editContent.trim() });
      setEditingId(null);
      fetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await commentsAPI.delete(id);
      toast.success('Comment deleted.');
      fetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const initials = (name) => name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
        Comments ({comments.length})
      </h3>

      {/* Comment list */}
      <div className="space-y-3 max-h-64 overflow-y-auto mb-4 pr-1">
        {loading ? (
          <div className="flex justify-center py-4"><Spinner size="md" /></div>
        ) : comments.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No comments yet. Be the first!</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="flex gap-2.5 group">
              <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-700 dark:text-primary-300 text-xs font-semibold flex-shrink-0 mt-0.5">
                {initials(c.user.fullName)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{c.user.fullName}</span>
                  <span className="text-[10px] text-slate-400">{formatDate(c.createdAt, 'MMM d, h:mm a')}</span>
                </div>
                {editingId === c.id ? (
                  <div className="flex gap-2">
                    <input
                      className="input-field text-xs py-1.5 flex-1"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleEdit(c.id); if (e.key === 'Escape') setEditingId(null); }}
                      autoFocus
                    />
                    <button onClick={() => handleEdit(c.id)} className="p-1.5 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"><Check size={13} /></button>
                    <button onClick={() => setEditingId(null)} className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"><X size={13} /></button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-words">{c.content}</p>
                    {c.user.id === user?.id && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={() => { setEditingId(c.id); setEditContent(c.content); }} className="p-1 text-slate-400 hover:text-primary-500 rounded"><Pencil size={11} /></button>
                        <button onClick={() => handleDelete(c.id)} className="p-1 text-slate-400 hover:text-red-500 rounded"><Trash2 size={11} /></button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          className="input-field text-sm flex-1"
          placeholder="Write a comment…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
        />
        <button type="submit" className="btn-primary px-3" disabled={submitting || !content.trim()}>
          {submitting ? <Spinner size="sm" className="border-white border-t-transparent" /> : <Send size={15} />}
        </button>
      </form>
    </div>
  );
};

export default TaskComments;
