import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div className="text-center max-w-md">
      <div className="w-20 h-20 rounded-3xl bg-amber-50 flex items-center justify-center mx-auto mb-6">
        <AlertTriangle size={36} className="text-amber-500" />
      </div>
      <h1 className="text-6xl font-extrabold text-slate-900 mb-3">404</h1>
      <h2 className="text-xl font-semibold text-slate-700 mb-2">Page not found</h2>
      <p className="text-sm text-slate-500 mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary btn-lg inline-flex">
        <Home size={18} /> Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
