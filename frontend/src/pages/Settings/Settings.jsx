import { useState } from 'react';
import { Moon, Sun, Monitor, Bell, Palette, Shield, ChevronRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';

const Section = ({ title, icon: Icon, children }) => (
  <div className="card p-6">
    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
      <Icon size={15} className="text-primary-500" /> {title}
    </h3>
    {children}
  </div>
);

const Toggle = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
    <div>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</p>
      {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
    </div>
    <button
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${checked ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-600'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  </div>
);

const Settings = () => {
  const { theme, toggleTheme, isDark } = useTheme();

  // Notification prefs (stored in localStorage)
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('notifPrefs') || '{"tasks":true,"projects":true,"reminders":true}'); }
    catch { return { tasks: true, projects: true, reminders: true }; }
  });

  const saveNotifPrefs = (key, value) => {
    const updated = { ...notifPrefs, [key]: value };
    setNotifPrefs(updated);
    localStorage.setItem('notifPrefs', JSON.stringify(updated));
    toast.success('Preference saved.');
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Customize your ProManage experience</p>
      </div>

      {/* Appearance */}
      <Section title="Appearance" icon={Palette}>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Choose your preferred theme</p>
        <div className="grid grid-cols-2 gap-3">
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => value !== theme && toggleTheme()}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === value ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme === value ? 'bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-300' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                <Icon size={16} />
              </div>
              <div className="text-left">
                <p className={`text-sm font-medium ${theme === value ? 'text-primary-700 dark:text-primary-300' : 'text-slate-700 dark:text-slate-300'}`}>{label}</p>
                {theme === value && <p className="text-xs text-primary-500">Active</p>}
              </div>
            </button>
          ))}
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" icon={Bell}>
        <Toggle
          label="Task notifications"
          description="Get notified when tasks are created, updated, or completed"
          checked={notifPrefs.tasks}
          onChange={() => saveNotifPrefs('tasks', !notifPrefs.tasks)}
        />
        <Toggle
          label="Project notifications"
          description="Get notified when projects are created or modified"
          checked={notifPrefs.projects}
          onChange={() => saveNotifPrefs('projects', !notifPrefs.projects)}
        />
        <Toggle
          label="Overdue reminders"
          description="Highlight tasks that have passed their due date"
          checked={notifPrefs.reminders}
          onChange={() => saveNotifPrefs('reminders', !notifPrefs.reminders)}
        />
      </Section>

      {/* Account security info */}
      <Section title="Security" icon={Shield}>
        <div className="space-y-3">
          {[
            { label: 'Password', value: 'Last changed: account creation', action: 'Change', link: '/profile' },
            { label: 'Session', value: 'JWT tokens expire after 7 days', action: null },
            { label: 'Data', value: 'All passwords are bcrypt-hashed', action: null },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.value}</p>
              </div>
              {item.action && (
                <a href={item.link} className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                  {item.action} <ChevronRight size={12} />
                </a>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* App info */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">ProManage</p>
            <p className="text-xs text-slate-400 mt-0.5">Version 1.0.0 · Built with React + Node.js</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">PM</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
