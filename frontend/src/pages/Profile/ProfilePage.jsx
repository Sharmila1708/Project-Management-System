import { useEffect, useState } from 'react';
import { User, Lock, Mail, Calendar, FolderOpen, CheckSquare, Save } from 'lucide-react';
import { profileAPI } from '../../api/extras';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/common/Spinner';
import { formatDate, extractErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Profile form
  const [fullName, setFullName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    profileAPI.get()
      .then((r) => {
        setProfile(r.data.data);
        setFullName(r.data.data.user.fullName);
      })
      .catch(() => toast.error('Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await profileAPI.update({ fullName });
      const updatedUser = res.data.data.user;
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Profile updated!');
      setProfile((p) => ({ ...p, user: updatedUser }));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await profileAPI.changePassword({ currentPassword, newPassword });
      toast.success('Password changed successfully!');
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="xl" /></div>;

  const { stats } = profile;
  const initials = profile.user.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="page-title">Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage your account information and security settings</p>
      </div>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-slate-100 dark:border-slate-700">
          <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-700 dark:text-primary-300 text-2xl font-bold">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{profile.user.fullName}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Mail size={13} /> {profile.user.email}
            </p>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
              <Calendar size={11} /> Member since {formatDate(profile.user.createdAt)}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Projects', value: stats.totalProjects, icon: FolderOpen, color: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30' },
            { label: 'Total Tasks', value: stats.totalTasks, icon: CheckSquare, color: 'bg-violet-50 text-violet-600 dark:bg-violet-900/30' },
            { label: 'Completed', value: stats.completedTasks, icon: CheckSquare, color: 'bg-green-50 text-green-600 dark:bg-green-900/30' },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium mt-1 opacity-80">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Edit name form */}
        <form onSubmit={handleUpdateProfile}>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
            <User size={15} /> Edit Profile
          </h3>
          <div className="space-y-3">
            <div>
              <label className="label">Full Name</label>
              <input
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input-field opacity-60" value={profile.user.email} disabled />
              <p className="text-xs text-slate-400 mt-1">Email cannot be changed.</p>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary" disabled={savingProfile || fullName.trim() === profile.user.fullName}>
                {savingProfile ? <Spinner size="sm" className="border-white border-t-transparent" /> : <Save size={15} />}
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Change Password card */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
          <Lock size={15} /> Change Password
        </h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input-field" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input-field" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input-field" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat new password" />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={savingPassword || !currentPassword || !newPassword || !confirmPassword}>
              {savingPassword ? <Spinner size="sm" className="border-white border-t-transparent" /> : <Lock size={15} />}
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
