import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderOpen, CheckSquare, Trello, BarChart2, User, Settings, X } from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderOpen, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/kanban', icon: Trello, label: 'Kanban Board' },
  { to: '/statistics', icon: BarChart2, label: 'Statistics' },
];

const bottomItems = [
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const NavItem = ({ to, icon: Icon, label, onClose }) => (
  <li>
    <NavLink
      to={to}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
          isActive
            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={18} className={isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'} />
          {label}
        </>
      )}
    </NavLink>
  </li>
);

const Sidebar = ({ isOpen, onClose }) => (
  <>
    {isOpen && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />}
    <aside className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 z-50 flex flex-col sidebar-transition lg:static lg:translate-x-0 lg:z-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center shadow-sm">
            <span className="text-white text-sm font-bold">PM</span>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-50">ProManage</p>
            <p className="text-xs text-slate-400">Workspace</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden">
          <X size={18} />
        </button>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Main</p>
        <ul className="space-y-0.5 mb-6">
          {navItems.map((item) => <NavItem key={item.to} {...item} onClose={onClose} />)}
        </ul>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Account</p>
        <ul className="space-y-0.5">
          {bottomItems.map((item) => <NavItem key={item.to} {...item} onClose={onClose} />)}
        </ul>
      </nav>

      <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-700">
        <p className="text-xs text-slate-400">© 2024 ProManage</p>
      </div>
    </aside>
  </>
);

export default Sidebar;
