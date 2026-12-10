import { Navigate, Outlet } from "react-router-dom";

// Each role has its own token name in localStorage.
// A student token cannot open teacher or admin pages.
function PrivateRoute({ role }) {
  const tokenNames = {
    Teacher: "token",
    Student: "studentToken",
    Admin: "adminToken",
  };

  const token = localStorage.getItem(tokenNames[role]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default PrivateRoute;
