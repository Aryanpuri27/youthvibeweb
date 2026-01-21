// Protected Route Component - Guards routes that require authentication
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "../store/authStore";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const location = useLocation();
  const { isAuthenticated, user, isSessionValid } = useAuthStore();

  // Check if user is authenticated
  if (!isAuthenticated || !isSessionValid()) {
    // Redirect to login page, saving the attempted URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // For admin routes, check if user has admin role
  if (requireAdmin && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
