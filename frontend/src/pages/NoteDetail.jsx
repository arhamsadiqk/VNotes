import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getNote, getComments, voteOnNote, addComment } from "../api";

export default function NoteDetail() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getNote(id).then((res) => setNote(res.data)).catch(() => setError("Note not found"));
    getComments(id).then((res) => setComments(res.data)).catch(console.error);
  }, [id]);

  async function handleVote(value) {
    try {
      const res = await voteOnNote(id, value);
      // the vote endpoint returns updated counts, so we just merge them in
      setNote((prev) => ({ ...prev, upvotes: res.data.upvotes, downvotes: res.data.downvotes }));
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Vote failed");
    }
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await addComment(id, newComment);
      setComments((prev) => [...prev, res.data]);
      setNewComment("");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not post comment");
    }
  }

  if (error && !note) return <p style={{ textAlign: "center", marginTop: 80 }}>{error}</p>;
  if (!note) return <p style={{ textAlign: "center", marginTop: 80 }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif" }}>
      <Link to="/">← Back to notes</Link>

      <h1>{note.title}</h1>
      <p style={{ color: "#888" }}>Subject: {note.subject}</p>
      <p style={{ whiteSpace: "pre-wrap" }}>{note.content}</p>

      <div style={{ margin: "20px 0" }}>
        <button onClick={() => handleVote(1)}>▲ {note.upvotes}</button>{" "}
        <button onClick={() => handleVote(-1)}>▼ {note.downvotes}</button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>Comments ({comments.length})</h3>
      {comments.map((c) => (
        <div key={c.id} style={{ borderTop: "1px solid #eee", padding: "8px 0" }}>
          {c.text}
        </div>
      ))}

      <form onSubmit={handleComment} style={{ marginTop: 16 }}>
        <textarea
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          style={{ width: "100%", padding: 8, minHeight: 60 }}
        />
        <button style={{ marginTop: 8 }}>Post comment</button>
      </form>
    </div>
  );
}