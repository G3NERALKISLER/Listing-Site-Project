import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateListing from "./pages/CreateListing";
import Home from "./pages/Home";
import ListingDetail from "./pages/ListingDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import "./App.css";
import "./style.css";

export default function App() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p>Loading...</p>;

  return (
    <>
      <nav className="nav">
        <Link to="/" className="brand">CarList</Link>
        <div className="nav-links">
          {user?.role === "seller" && <Link to="/sell">Sell a car</Link>}
          {user ? (
            <button onClick={logout}>Log out</button>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/sell" element={<ProtectedRoute sellerOnly><CreateListing /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}