import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { formatErrors } from "../api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState([]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setErrors(formatErrors(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 320, margin: "40px auto" }}>
      <h2>Log in</h2>
      {errors.map((m) => (
        <p key={m} style={{ color: "crimson" }}>{m}</p>
      ))}
      <input name="email" type="email" placeholder="Email"
             value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password"
             value={form.password} onChange={handleChange} required />
      <button type="submit">Log in</button>
      <p>No account? <Link to="/register">Register</Link></p>
    </form>
  );
}