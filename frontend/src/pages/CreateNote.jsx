import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createNote } from "../api";

export default function CreateNote() {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await createNote({ title, subject, content });
      navigate(`/notes/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create note");
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif" }}>
      <Link to="/">← Back to notes</Link>
      <h1>New note</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}
               style={{ width: "100%", padding: 8, marginBottom: 10 }} />
        <input placeholder="Subject (e.g. CS)" value={subject} onChange={(e) => setSubject(e.target.value)}
               style={{ width: "100%", padding: 8, marginBottom: 10 }} />
        <textarea placeholder="Content" value={content} onChange={(e) => setContent(e.target.value)}
                  style={{ width: "100%", padding: 8, minHeight: 200, marginBottom: 10 }} />
        <button>Create note</button>
      </form>
    </div>
  );
}