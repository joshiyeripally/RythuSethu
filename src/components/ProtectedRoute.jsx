import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, requireProfile = true, requireAdmin = false }) {
  const { user, profile, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-green-900 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin) {
    if (!isAdmin) {
      return <Navigate to="/dashboard" replace />;
    }
    return children;
  }

  if (requireProfile && !profile?.profileCompleted && location.pathname !== '/wizard') {
    return <Navigate to="/wizard" replace />;
  }

  return children;
}
