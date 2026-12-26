import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Only renders its children if the user is logged in, otherwise redirects to /login
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;