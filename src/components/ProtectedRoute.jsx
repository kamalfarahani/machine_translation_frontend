import { Navigate } from 'react-router-dom';
import { useMemo } from 'react';

const ProtectedRoute = ({ children, redirectTo = "/login" }) => {
  const isAuthenticated = useMemo(() => {
    const sessionToken = sessionStorage.getItem('access_token');
    const localToken = localStorage.getItem('access_token');
    
    // Check if any token exists and is not empty
    const token = sessionToken || localToken;
    return token && token.trim() !== '';
  }, []);

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default ProtectedRoute;
