import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.post("/signup", { name, email, password });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "Signup failed");
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h2>Sign up for VNotes</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={name} style={{ width: "100%", padding: 8, marginBottom: 10 }}
               onChange={(e) => setName(e.target.value)} />
        <input placeholder="Email" value={email} style={{ width: "100%", padding: 8, marginBottom: 10 }}
               onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} style={{ width: "100%", padding: 8, marginBottom: 10 }}
               onChange={(e) => setPassword(e.target.value)} />
        <button style={{ width: "100%", padding: 10 }}>Sign up</button>
      </form>
      <p>Have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}