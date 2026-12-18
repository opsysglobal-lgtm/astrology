import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentAdmin, getStoredToken, logoutAdmin } from '../services/adminService';

function ProtectedRoute({ children }) {
  const token = getStoredToken();
  const [status, setStatus] = useState(token ? 'checking' : 'unauthenticated');

  useEffect(() => {
    let active = true;
    if (!token) {
      return undefined;
    }

    getCurrentAdmin()
      .then(() => {
        if (active) setStatus('authenticated');
      })
      .catch(() => {
        logoutAdmin();
        if (active) setStatus('unauthenticated');
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (status === 'checking') {
    return (
      <div className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 text-sm font-medium text-[#3d282c] shadow-sm">
        Verifying admin session...
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
