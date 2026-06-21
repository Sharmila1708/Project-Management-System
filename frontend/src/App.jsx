import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PageLoader } from './components/common/Spinner';
import Layout from './components/layout/Layout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard';
import ProjectsList from './pages/Projects/ProjectsList';
import ProjectDetail from './pages/Projects/ProjectDetail';
import TasksList from './pages/Tasks/TasksList';
import KanbanBoard from './pages/Kanban/KanbanBoard';
import Statistics from './pages/Statistics/Statistics';
import ProfilePage from './pages/Profile/ProfilePage';
import Settings from './pages/Settings/Settings';
import NotFound from './pages/NotFound';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <PageLoader />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <PageLoader />;
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
    <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="dashboard"  element={<Dashboard />} />
      <Route path="projects"   element={<ProjectsList />} />
      <Route path="projects/:id" element={<ProjectDetail />} />
      <Route path="tasks"      element={<TasksList />} />
      <Route path="kanban"     element={<KanbanBoard />} />
      <Route path="statistics" element={<Statistics />} />
      <Route path="profile"    element={<ProfilePage />} />
      <Route path="settings"   element={<Settings />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1e293b',
              color: '#f8fafc',
              fontSize: '13px',
              fontWeight: '500',
              borderRadius: '10px',
              padding: '12px 16px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.18)',
            },
            success: { iconTheme: { primary: '#4ade80', secondary: '#1e293b' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#1e293b' } },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;
