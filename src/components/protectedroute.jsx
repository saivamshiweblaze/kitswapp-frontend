import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
 
export default function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("access_token");
  if (!token) return <Navigate to="/login" replace />;
 
  try {
    const decoded  = jwtDecode(token);
    const role     = decoded.role?.toLowerCase();
    const expired  = decoded.exp * 1000 < Date.now();
 
    if (expired) {
      const refresh = localStorage.getItem("refresh_token");
      if (!refresh) { localStorage.clear(); return <Navigate to="/login" replace />; }
      // Let the axios interceptor handle the refresh silently
    }
 
    if (role !== allowedRole.toLowerCase()) {
      // Redirect to correct dashboard instead of login
      const routes = {
        hod:         "/hod/dashboard",
        faculty:     "/faculty/dashboard",
        student:     "/student/dashboard",
        exam_branch: "/exam/dashboard",
      };
      return <Navigate to={routes[role] || "/login"} replace />;
    }
 
    return children;
  } catch {
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }
}
 