import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // our backend login expects FORM data, not JSON
      const form = new URLSearchParams();
      form.append("username", email);
      form.append("password", password);
      const res = await api.post("/login", form);
      localStorage.setItem("token", res.data.access_token);
      navigate("/");
    } catch {
      setError("Invalid email or password");
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h2>Log in to VNotes</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Email" value={email} style={{ width: "100%", padding: 8, marginBottom: 10 }}
               onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} style={{ width: "100%", padding: 8, marginBottom: 10 }}
               onChange={(e) => setPassword(e.target.value)} />
        <button style={{ width: "100%", padding: 10 }}>Log in</button>
      </form>
      <p>No account? <Link to="/signup">Sign up</Link></p>
    </div>
  );
}