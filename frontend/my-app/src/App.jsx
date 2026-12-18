import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";

function Home() {
  const { user } = useAuth();
  return (
    <h1 style={{ textAlign: "center" }}>
      {user ? `Welcome, ${user.email}` : "Welcome to CarList"}
    </h1>
  );
}

export default function App() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p>Loading...</p>;

  return (
    <>
      <nav style={{ display: "flex", gap: 16, padding: 16 }}>
        <Link to="/">Home</Link>
        {user ? (
          <button onClick={logout}>Log out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}