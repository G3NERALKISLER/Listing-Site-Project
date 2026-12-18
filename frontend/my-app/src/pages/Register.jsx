import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { formatErrors } from "../api";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "", password: "", phone: "", role: "buyer",
  });
  const [errors, setErrors] = useState([]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    try {
      await register(form);
      navigate("/login");
    } catch (err) {
      setErrors(formatErrors(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 320, margin: "40px auto" }}>
      <h2>Register</h2>
      {errors.map((m) => (
        <p key={m} style={{ color: "crimson" }}>{m}</p>
      ))}
      <input name="email" type="email" placeholder="Email"
             value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password"
             value={form.password} onChange={handleChange} required />
      <input name="phone" placeholder="Phone (0712345678)"
             value={form.phone} onChange={handleChange} />
      <select name="role" value={form.role} onChange={handleChange}>
        <option value="buyer">I want to buy</option>
        <option value="seller">I want to sell</option>
      </select>
      <button type="submit">Create account</button>
      <p>Have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}