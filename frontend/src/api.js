import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000" });

// attach the JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
export const getNote = (id) => api.get(`/notes/${id}`);
export const voteOnNote = (id, value) => api.post(`/notes/${id}/vote`, { value });
export const getComments = (id) => api.get(`/notes/${id}/comments`);
export const addComment = (id, text) => api.post(`/notes/${id}/comments`, { text });
export const createNote = (note) => api.post("/notes", note);