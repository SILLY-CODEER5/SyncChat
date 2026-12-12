import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

export default function ProtectedRoute({ children }) {
  const { authUser, token } = useAuthStore();

  if (!authUser || !token) {
    return <Navigate to="/login" replace />;
  }

  return children || <Outlet />;
}
