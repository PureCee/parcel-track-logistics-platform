import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RoleRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "customer":
      return <Navigate to="/customer/dashboard" replace />;

    case "dispatcher":
      return <Navigate to="/dispatcher/dashboard" replace />;

    case "courier":
      return <Navigate to="/courier/dashboard" replace />;

    case "admin":
      return <Navigate to="/admin/dashboard" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
};

export default RoleRedirect;