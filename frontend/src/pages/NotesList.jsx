import { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";

export default function NotesList() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loggedIn] = useState(!!localStorage.getItem("token"));

  useEffect(() => {
    if (!loggedIn) return;
    const q = search.trim();
    const request = q
      ? api.get("/notes/search", { params: { q } })
      : api.get("/notes");
    request.then((res) => setNotes(res.data)).catch(console.error);
  }, [search, loggedIn]);

  if (!loggedIn) {
    return <p style={{ textAlign: "center", marginTop: 80 }}>Please log in first.</p>;
  }

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>VNotes</h1>
        <button onClick={() => { localStorage.removeItem("token"); window.location.href = "/login"; }}>
          Log out
        </button>
        <Link to="/new" style={{ marginRight: 10 }}>+ New note</Link>
      </div>

      <input
        placeholder="Search notes (title, subject, or content)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 20 }}
      />

      {notes.length === 0 && <p>No notes found.</p>}
      {notes.map((n) => (
        <div key={n.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>
            <Link to={`/notes/${n.id}`}>{n.title}</Link>{" "}
            <small style={{ color: "#888" }}>({n.subject})</small>
          </h3>
          <p>{n.content.slice(0, 120)}{n.content.length > 120 ? "..." : ""}</p>
          <span>▲ {n.upvotes} &nbsp; ▼ {n.downvotes}</span>
        </div>
      ))}
    </div>
  );
}