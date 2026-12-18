import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function ProtectedRoute({ children, sellerOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (sellerOnly && user.role !== "seller") {
    return <p className="page">Only seller accounts can post listings.</p>;
  }
  return children;
}