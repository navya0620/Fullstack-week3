import { useEffect, useRef, useState } from "react";
import api from "../api";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// Props: onAdd (function that receives { title, description, image, priority, dueDate })
function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);

  // Free the temporary preview URL when it changes or the component closes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFile = (event) => {
    const chosen = event.target.files[0];
    if (!chosen) return;

    if (!ALLOWED_TYPES.includes(chosen.type)) {
      setError("Choose a JPG, PNG, WEBP or GIF image.");
      event.target.value = "";
      return;
    }
    if (chosen.size > MAX_SIZE) {
      setError("Image must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen)); // local preview, nothing uploaded yet
  };

  const clearImage = () => {
    setFile(null);
    setPreview("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError("Title must be at least 2 characters.");
      return;
    }
    setError("");
    setSaving(true);

    try {
      let image = "";
      if (file) {
        // Upload the image first (multipart/form-data), then save the task with its URL
        const formData = new FormData();
        formData.append("image", file);
        const { data } = await api.post("/upload", formData);
        image = data.url;
      }
      await onAdd({ title: title.trim(), description: description.trim(), image, priority, dueDate });
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
      clearImage();
    } catch (err) {
      setError(err.response?.data?.message || "Could not upload the image.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New task title"
        aria-label="Task title"
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        aria-label="Task description"
      />
      <button type="submit" className="btn" disabled={saving}>
        {saving ? "Saving..." : "Add task"}
      </button>

      <div className="form-extra">
        <label htmlFor="task-priority">Priority</label>
        <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <label htmlFor="task-due">Due date</label>
        <input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>

      <div className="image-picker">
        <label htmlFor="task-image">Image (optional, max 2 MB)</label>
        <input
          id="task-image"
          ref={fileInput}
          type="file"
          accept="image/png, image/jpeg, image/webp, image/gif"
          onChange={handleFile}
        />
        {preview && (
          <div className="preview">
            <img src={preview} alt="Selected preview" />
            <button type="button" className="btn btn-outline" onClick={clearImage}>
              Remove image
            </button>
          </div>
        )}
      </div>

      {error && <span className="error">{error}</span>}
    </form>
  );
}

export default TaskForm;