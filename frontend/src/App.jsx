import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotesList from "./pages/NotesList";
import NoteDetail from "./pages/NoteDetail";
import CreateNote from "./pages/CreateNote";

// inside <Routes>, above the "*" route:


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/notes/:id" element={<NoteDetail />} />
        <Route path="/new" element={<CreateNote />} />
        <Route path="/" element={<NotesList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}