import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    // Check authentication status
    const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    setIsAuthenticated(!!userId);
    setUserRole(isAdmin ? 'admin' : 'user');
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    // Redirect to login if not authenticated
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect based on role
    if (userRole === 'admin') {
      return <Navigate to="/AdminDashboard" replace />;
    } else {
      return <Navigate to="/BookingDashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;