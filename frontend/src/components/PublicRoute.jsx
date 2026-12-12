import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

export default function PublicRoute({ children }) {
  const { authUser, token } = useAuthStore();

  if (authUser && token) {
    return <Navigate to="/" replace />;
  }

  return children || <Outlet />;
}
