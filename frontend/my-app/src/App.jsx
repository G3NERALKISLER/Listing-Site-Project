import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateListing from "./pages/CreateListing";
import EditListing from "./pages/EditListing";
import Home from "./pages/Home";
import ListingDetail from "./pages/ListingDetail";
import Login from "./pages/Login";
import MyListings from "./pages/MyListings";
import Register from "./pages/Register";
import "./style.css";
export default function App() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p>Loading...</p>;

  return (
    <>
      <nav className="nav">
        <Link to="/" className="brand">CarList</Link>
        <div className="nav-links">
          {user?.role === "seller" && (
            <>
              <Link to="/my-listings">My listings</Link>
              <Link to="/sell">Sell a car</Link>
            </>
          )}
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
        <Route path="/listings/:id/edit" element={<ProtectedRoute sellerOnly><EditListing /></ProtectedRoute>} />
        <Route path="/my-listings" element={<ProtectedRoute sellerOnly><MyListings /></ProtectedRoute>} />
        <Route path="/sell" element={<ProtectedRoute sellerOnly><CreateListing /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}